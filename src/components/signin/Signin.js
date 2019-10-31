import React, { Component } from 'react';
import { FormGroup, ControlLabel, FormControl, Button, Checkbox, HelpBlock } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import "./Signin.css";
import Cookies from 'universal-cookie';
import UserService from '../../services/UserService'
import Header from '../header/Header';
import { TOKEN, USER } from '../../utils/Constant';
const cookies = new Cookies();
var $ = window.jQuery;

class Signin extends Component {
    constructor(props, context) {
        super(props, context);

        this.state = {
            username: '',
            password: '',
            errorMsg: '',
            formSubmit: false,
            error: false,
            isLoading: false,
            rememberMe: localStorage.getItem('rememberMe')
        };
    }

    // change background image css according to signin
    componentWillMount() {
        $('html').css({
            'background-size': 'cover',
            'background-repeat': 'no-repeat'
        });
    }

    componentDidMount() {
        this.getUserNameAndPassword();

    }

    getUserNameAndPassword (){
        if(localStorage.getItem('username') && localStorage.getItem('password')){
            this.setState({
                username:localStorage.getItem('username'),
                password:localStorage.getItem('password')
            });
        }
        else {
            this.setState({
                rememberMe:false
            });
        }
    }
    getUsernameValidationState() {
        const length = this.state.username.length;
        if (!length && this.state.formSubmit) return 'error';
    }

    getPasswordValidationState() {
        const length = this.state.password.length;
        if (!length && this.state.formSubmit) return 'error';
    }

    errorHandler(e) {
        let error = "Server error";
        e.response && (error = e.response.data.message.replace("Authentication Failed: ", ""));
        this.setState({ error });
    }

    submit(e){
        e.preventDefault();

        this.setState({
            formSubmit: true,
            error: false
        });
        const username = this.state.username;
        const password = this.state.password;

        if(username.length && password.length) {
            this.setState({
                isLoading: true
            });
            // this.props.history.push('/dashboard');

            let payload = {
                "userName": this.state.username,
                "password": this.state.password
            };

            UserService.signIn(payload)
                .then((response) => {
                    this.setState({ error: false });
                    let tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    cookies.set(TOKEN, response.headers['authorization'], {expires: tomorrow});
                    UserService.getUser(response.headers['userid'])
                        .then((response) => {
                            cookies.set(USER, response.data, {expires: tomorrow});
                            if(this.state.rememberMe)
                            {
                                localStorage.setItem('username',this.state.username);
                                localStorage.setItem('password',this.state.password);
                                localStorage.setItem('rememberMe',this.state.rememberMe);
                            }
                            else
                            {
                                localStorage.setItem('username','');
                                localStorage.setItem('password','');
                                localStorage.setItem('rememberMe',"false");
                            }

                            this.props.history.push('/');
                        })
                        .catch((e) => {
                            this.errorHandler(e);
                            this.setState({
                                isLoading: false
                            });
                        });
                })
                .catch((e) => {
                    console.log(e);
                    this.errorHandler(e);
                    this.setState({
                        isLoading: false
                    });
                });
        }
    }

    render() {
        const { formSubmit, isLoading, username, password,rememberMe } = this.state;

        return (
            <div id="signin">
                <Header isLogin={false} history={this.props.history}/>
                <form className="form-signin" onSubmit={this.submit.bind(this)}>
                    <h2 className="form-signin-heading">Sign In</h2>
                    <FormGroup validationState={this.getUsernameValidationState()}>
                        <ControlLabel>Username</ControlLabel>
                        <FormControl
                            type="text"
                            value={username}
                            placeholder="Username"
                            onChange={(event) => {this.setState({ username: event.target.value })}}
                        />
                        <FormControl.Feedback />
                        {!username.length && formSubmit && <HelpBlock>Please enter Username</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getPasswordValidationState()}>
                        <ControlLabel>Password</ControlLabel>
                        <FormControl
                            type="password"
                            value={password}
                            placeholder="Password"
                            onChange={(event) => {this.setState({ error: '', password: event.target.value })}}
                        />
                        <FormControl.Feedback />
                        {!password.length && formSubmit && <p style={{ color: 'red', textAlign: 'right'}}>Please enter password</p>}
                    </FormGroup>

                    <FormGroup>
                        <Checkbox
                            value={rememberMe}
                            checked={this.state.rememberMe}
                            onChange={(event) => {this.setState({ error: '', rememberMe: event.target.checked })}}
                        >Remember me</Checkbox>
                    </FormGroup>

                    {this.state.error && <p className="text-error text-center">{this.state.error}</p>}

                    <Button
                        block
                        bsSize="large"
                        className="signin-btn"
                        bsClass="btn"
                        disabled={isLoading}
                        type="submit">Sign In {isLoading ? <i className="fa fa-spinner fa-spin"></i> : ''}</Button>

                    <p style={{textAlign: 'center'}}><Link to={{ pathname: '/forgot' }} >Forgot your password?</Link></p>
                    <p style={{textAlign: 'center'}}>Not yet a member? <Link to={{ pathname: '/signup' }} >Register here</Link></p>
                </form>
            </div>
        );
    }
}

export default Signin;
