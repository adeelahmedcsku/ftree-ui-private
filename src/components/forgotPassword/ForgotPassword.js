import React, { Component } from 'react';
import { FormGroup, ControlLabel, FormControl, Button, HelpBlock } from 'react-bootstrap';
import "./ForgotPassword.css";
import Header from '../header/Header';
import UserService from "../../services/UserService";
import Toast from "../../utils/toast";

class ForgotPassword extends Component {
    constructor(props, context) {
        super(props, context);

        this.state = {
            email: '',
            isLoading: false,
            formSubmit: false
        };
    }

    validateEmail(email) {
        if(email && email.length) {
            var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(String(email).toLowerCase());
        }
        return true;
    }

    getEmailValidationState(){
        if(this.state.formSubmit && !this.state.email.length) return 'error';
        else if(this.state.formSubmit && !this.validateEmail(this.state.email)) return 'error';
        else if(this.state.email.length > 0) return 'success';
    }

    back() {
        this.props.history.push('/signin');
    }

    submit(e){
        e.preventDefault();
        this.setState({
            formSubmit: true
        });
        if(this.state.email.length === 0) return;
        if(!this.validateEmail(this.state.email)) return;

        this.setState({
            isLoading: true
        });
        UserService.resetPassword(this.state.email)
            .then((response) => {
                this.toast.showToast("success", "We have sent you password in email");
                setTimeout(() => this.props.history.push('/signin'), 5000);
            })
            .catch((error) => {
                this.setState({
                    isLoading: false
                });
                this.toast.showToast("error", error.response ? error.response.data : "Server error");
            });
    }

    render() {
        const { isLoading, email, formSubmit } = this.state;

        return (
            <div id="forgot">
                <Header isLogin={false} history={this.props.history}/>
                <Toast ref={instance => { this.toast = instance; }} />
                <form className="form-forgot" onSubmit={this.submit.bind(this)}>
                    <h2 className="form-forgot-heading">Forgot your password</h2>
                    <FormGroup validationState={this.getEmailValidationState()}>
                        <ControlLabel>Email</ControlLabel>
                        <FormControl
                            type="text"
                            value={email}
                            placeholder="Email"
                            onChange={(event) => {this.setState({ email: event.target.value })}}
                        />
                        <FormControl.Feedback />
                        {formSubmit && !this.validateEmail(this.state.email) &&  <p style={{ color: 'red' }}>Invalid email address</p>}
                        {formSubmit && !email.length &&  <p style={{ color: 'red' }}>Email address required</p>}
                    </FormGroup>

                    <div className="row">
                        <div className="col-sm-6">
                            <Button
                                className="forgot-btn cancel-btn"
                                bsClass="btn"
                                disabled={isLoading}
                                onClick={!isLoading ? this.back.bind(this) : null}
                                type="button">Cancel</Button>
                        </div>
                        <div className="col-sm-6">
                            <Button
                                className="forgot-btn"
                                bsClass="btn"
                                disabled={isLoading}
                                onClick={!isLoading ? this.handleClick : null}
                                type="submit">Submit {isLoading && <i className="fa fa-spinner fa-spin"></i>}</Button>
                        </div>
                    </div>
                </form>
            </div>
        );
    }
}

export default ForgotPassword;
