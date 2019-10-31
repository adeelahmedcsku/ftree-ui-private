import React, {Component} from 'react';
import {FormGroup, ControlLabel, FormControl, Button, OverlayTrigger, Modal,Alert,HelpBlock} from 'react-bootstrap';
import {CountryDropdown, RegionDropdown} from 'react-country-region-selector';
import "./Signup.css";
import UserService from '../../services/UserService';
import Header from '../header/Header';
var $ = window.jQuery;

class Signup extends Component {
    constructor(props, context) {
        super(props, context);

        this.state = {
            firstName: '',
            lastName: '',
            phoneNumber: '',
            email: '',
            userName: '',
            password: '',
            cnfpassword: '',
            address_line1: '',
            address_line2: '',
            country: '',
            state: '',
            city: '',
            zipCode: '',
            isLoading: false,
            registerPopup: false,
            usernameAlreadyExist:false,
            emailAlreadyExist:false,
            formSubmit: false,
            error: false
        };

        this.handleClose = this.handleClose.bind(this);
        this.validateEmail = this.validateEmail.bind(this);

    }

    // change background image css according to signup
    componentWillMount() {
        $('html').css({
            'background-size': 'inherit',
            'background-repeat': 'repeat'
        });
    }

    componentDidMount(){
        // pre-filled email issue in firefox
        setTimeout(() => {
            this.setState({email: ''})
        },100);
    }

    checkNumber(text) {
        return /\d/.test(text);
    }

    checkSpecialChar(text) {
        let format = /[ !@#$%^&*()+=\[\]{};':"\\|,.<>\/?]/;
        return format.test(text);
    }

    checkSpecialCharForFirstLast(text) {
        let format = /[!@#$%^&*()+=\[\]{};':"\\|,.<>\/?]/;
        return format.test(text);
    }

    selectRegion (val) {
        this.setState({ state: val });
    }

    selectCountry(val) {
        this.setState({country: val});
    }

    handleClose() {
        this.setState({ registerPopup: false });
        this.props.history.push('/');
    }

    getFirstNameValidationState() {
        const length = this.state.firstName.length;
        if(this.state.formSubmit && !length) return 'error';
        else if(length > 25) return 'error';
        else if(length && this.checkNumber(this.state.firstName)) return 'error';
        else if(length && this.checkSpecialCharForFirstLast(this.state.firstName)) return 'error';
        else if (length > 0 && length < 25) return 'success';
    }

    getLastNameValidationState() {
        const length = this.state.lastName.length;
        if(this.state.formSubmit && !length) return 'error';
        else if(length > 25) return 'error';
        else if(length && this.checkNumber(this.state.lastName)) return 'error';
        else if(length && this.checkSpecialCharForFirstLast(this.state.lastName)) return 'error';
        else if (length > 0 && length < 25) return 'success';
    }

    getUserNameValidationState() {
        const length = this.state.userName.length;
        if(this.state.formSubmit && !length) return 'error';
        else if(length && this.checkSpecialChar(this.state.userName)) return 'error';
        else if(this.state.usernameAlreadyExist) return 'error';
        else if (length && length < 5 || length > 25) return 'error';
        else if (length >= 5 && length < 26 && !this.state.usernameAlreadyExist) return 'success';
    }

    isUsernameAvailable() {
        let userName = this.state.userName;

        if (userName.length >= 5 && userName.length < 50) {
            UserService.validateUserName({ userName })
                .then((response)=> {
                    this.setState({usernameAlreadyExist:false});
                })
                .catch((error)=> {
                    console.log(error);
                    this.setState({usernameAlreadyExist:true});
                });
        }
    }

    /****************     Email Validation       **********************/
    validateEmail(email) {
        if(email && email.length) {
            var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(String(email).toLowerCase());
        }
        return true;
    }

    getEmailValidationState(){
        if(!this.validateEmail(this.state.email)) return 'error';
        else if (this.state.emailAlreadyExist) return 'error';
        else if (this.state.email.length > 0) return 'success';
        else if(this.state.formSubmit) return 'error';
    }

    isEmailAvailable() {
        let email = this.state.email;
        if (email.length && this.validateEmail(email)) {
            UserService.validateEmail({ email })
                .then((response)=> {
                    this.setState({emailAlreadyExist: false});
                })
                .catch((error)=> {
                    console.log(error);
                    this.setState({emailAlreadyExist: true});
                });
        }
    }
    /****************     Email Validation       **********************/

    getPasswordValidationState() {
        const length = this.state.password.length;
        if (length >= 8) return 'success';
        else if (length > 0) return 'error';
        else if(this.state.formSubmit) return 'error';
    }

    getCnfPasswordValidationState(){
        if(this.state.cnfpassword.length) {
            if(this.state.cnfpassword !== this.state.password) return 'error';
            else return 'success';
        }
    }

    getAddressValidationState(model, isCheckNumber) {
        if(this.state[model].length === 0 && this.state.formSubmit) return 'error';
        else if(isCheckNumber && this.state[model].length && this.checkNumber(this.state[model])) return 'error';
        else if(this.state[model].length > 0) return 'success';
    }

    getZipcodeValidationState() {
        let length = this.state.zipCode.length;
        if(!length && this.state.formSubmit) return 'error';
        else if(length > 12) return 'error';
        else if(length > 0) return 'success';
    }

    scrollToError() {
        if($('.has-error:visible:first').offset()) {
            $('html, body').animate({
                scrollTop: $('.has-error:visible:first').offset().top
            }, 1000);
        }
    }

    validateNumber(number) {
        const re = /^[0-9\b+]+$/;
        if (number === '' || re.test(number)) {
            this.setState({phoneNumber: number})
        }
    }

    submit(e) {
        e.preventDefault();
        this.setState({
            formSubmit: true
        });
        let { firstName, lastName, userName, email, password, cnfpassword, country, state, city, address_line1, address_line2, zipCode, phoneNumber, usernameAlreadyExist, emailAlreadyExist } = this.state;
        if(!firstName.length || firstName.length > 25) return this.scrollToError();
        else if(!lastName.length || lastName.length > 25) return this.scrollToError();
        else if(userName.length === 0 || userName.length < 5 || userName.length > 25) return this.scrollToError();
        else if(email.length === 0) return this.scrollToError();
        else if(this.checkSpecialCharForFirstLast(firstName)) return this.scrollToError();
        else if(this.checkNumber(firstName)) return this.scrollToError();
        else if(this.checkSpecialCharForFirstLast(lastName)) return this.scrollToError();
        else if(this.checkNumber(lastName)) return this.scrollToError();
        else if(this.checkSpecialChar(userName)) return this.scrollToError();
        else if(this.checkNumber(city)) return this.scrollToError();
        else if(zipCode.length === 0 || zipCode.length > 12) return this.scrollToError();
        else if(!this.validateEmail(email)) return this.scrollToError();
        else if(password.length < 8 || password !== cnfpassword) return this.scrollToError();
        else if(country.length === 0 || state.length === 0 || city.length === 0 || address_line1.length === 0 || zipCode.length === 0 || phoneNumber.length === 0) return this.scrollToError();
        this.setState({
            isLoading: true
        });
        UserService.validateUserName({ userName })
            .then((response) => {
                this.setState({usernameAlreadyExist:false});
                UserService.validateEmail({ email })
                    .then((response)=> {
                        this.setState({emailAlreadyExist: false});

                        var payload = {
                            firstName,
                            lastName,
                            userName,
                            email,
                            password,
                            country,
                            state,
                            city,
                            address_line1,
                            address_line2,
                            zipCode,
                            phoneNumber,
                            cnfpassword
                        };
                        UserService.signUp(payload)
                            .then((response) => {
                                if (response.status === 200) this.setState({registerPopup: true, isLoading: false});
                            })
                            .catch((error) => {
                                this.setState({
                                    isLoading: false,
                                    error: error.response.data.message
                                });
                            });
                    })
                    .catch((error)=> {
                        this.setState({emailAlreadyExist:true, isLoading: false}, () => {
                            this.scrollToError();
                        });
                    });
            })
            .catch((error) => {
                this.setState({usernameAlreadyExist:true, isLoading: false}, () => {
                    this.scrollToError();
                });
            });
    }

    render() {
        const {isLoading} = this.state;


        return (

            <div id="signup">


                <Modal show={this.state.registerPopup} onHide={this.handleClose}>
                    <Modal.Header closeButton>
                        <Modal.Title>Registration</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <h4>You are Registered Successfully.</h4>
                        <p>Your registration request is waiting for the approval by Admin. Once your request is approved you will receive an email of activation.</p>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button onClick={this.handleClose}>Ok</Button>
                    </Modal.Footer>
                </Modal>

                <Header isLogin={false} history={this.props.history}/>

                <form className="form-signup" onSubmit={this.submit.bind(this)} autoComplete="new-password" >

                    <div className="form-signup-heading">
                        <h2>Sign Up</h2>
                        <p><span className="required">*</span> means mandatory</p>
                    </div>
                    <div className="row">
                        <div className="col-sm-6">
                            <FormGroup validationState={this.getFirstNameValidationState()}>
                                <ControlLabel>First Name<span className="required">*</span></ControlLabel>
                                <FormControl
                                    type="text"
                                    value={this.state.firstName}
                                    placeholder="First Name"
                                    onChange={(event) => {this.setState({ firstName: event.target.value })}}
                                />
                                <FormControl.Feedback />
                                {(!this.state.firstName.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                                {this.state.firstName.length > 0 && this.checkNumber(this.state.firstName) && <HelpBlock>First name only accepts alphabetical letters</HelpBlock>}
                                {this.state.firstName.length > 0 && this.checkSpecialCharForFirstLast(this.state.firstName) && <HelpBlock>First name contains certain characters that aren't allowed</HelpBlock>}
                                {this.state.firstName.length > 25 && <HelpBlock>maximum length is 25 character</HelpBlock>}
                            </FormGroup>
                        </div>
                        <div className="col-sm-6">
                            <FormGroup validationState={this.getLastNameValidationState()}>
                                <ControlLabel>Last Name<span className="required">*</span></ControlLabel>
                                <FormControl
                                    type="text"
                                    value={this.state.lastName}
                                    placeholder="Last Name"
                                    onChange={(event) => {this.setState({ lastName: event.target.value })}}
                                />
                                <FormControl.Feedback />
                                {(!this.state.lastName.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                                {this.state.lastName.length > 0 && this.checkNumber(this.state.lastName) && <HelpBlock>Last name only accepts alphabetical letters</HelpBlock>}
                                {this.state.lastName.length > 0 && this.checkSpecialCharForFirstLast(this.state.lastName) && <HelpBlock>Last name contains certain characters that aren't allowed</HelpBlock>}
                                {this.state.lastName.length > 25 && <HelpBlock>maximum length is 25 character</HelpBlock>}
                            </FormGroup>
                        </div>
                    </div>

                    <FormGroup validationState={this.getUserNameValidationState()} >
                        <ControlLabel>Username<span className="required">*</span></ControlLabel>
                        <FormControl
                            type="text"
                            value={this.state.userName}
                            placeholder="Username"
                            onChange={(event) => {this.setState({ userName: event.target.value, usernameAlreadyExist: false })}}
                            name="UserName"
                            autoComplete="new-password"
                            ref={(input) => { this.UserName = input; }}
                        />
                        <FormControl.Feedback />
                        {(!this.state.userName.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                        {this.state.userName.length > 0 && this.state.userName.length < 5 && <HelpBlock>User Name should contain at least 5 characters</HelpBlock>}
                        {this.state.usernameAlreadyExist && <HelpBlock>Username already exists</HelpBlock>}
                        {this.state.userName.length > 25 && <HelpBlock>maximum length is 25 character</HelpBlock>}
                        {this.state.userName.length > 0 && this.checkSpecialChar(this.state.userName) && <HelpBlock>Username contains certain characters that aren't allowed</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getEmailValidationState()} autoComplete="off">
                        <ControlLabel>Email<span className="required">*</span></ControlLabel>
                        <FormControl
                            type="text"
                            value={this.state.email}
                            placeholder="Email"
                            autoComplete="nope"
                            id="real-email"
                           onChange={(event) => {this.setState({ email: event.target.value, emailAlreadyExist: false })}}
                        />
                        <FormControl.Feedback />
                        {(!this.state.email.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                        {!this.validateEmail(this.state.email) &&  <HelpBlock>Invalid email address</HelpBlock>}
                        {this.state.emailAlreadyExist && <HelpBlock>Email already exists</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getPasswordValidationState()}>
                        <ControlLabel>Password<span className="required">*</span></ControlLabel>
                        <input id="password" style={{display:'none'}} type="password" name="fakepasswordremembered"/>
                        <FormControl
                            type="password"
                            value={this.state.password}
                            placeholder="Password"
                            autoComplete="new-password"
                            onChange={(event) => {this.setState({ password: event.target.value })}}
                        />
                        <FormControl.Feedback />
                        {(!this.state.password.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                        {this.state.password.length > 0 && this.state.password.length < 8 && <HelpBlock>Password length must be 8 digits</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getCnfPasswordValidationState()}>
                        <ControlLabel>Confirm Password<span className="required">*</span></ControlLabel>
                        <FormControl
                            type="password"
                            value={this.state.cnfpassword}
                            placeholder="Confirm Password"
                            onChange={(event) => {this.setState({ cnfpassword: event.target.value })}}
                        />
                        <FormControl.Feedback />
                        {this.state.cnfpassword.length > 0 && this.getCnfPasswordValidationState() === "error" && <HelpBlock>Passwords does not match</HelpBlock>}
                     </FormGroup>

                    <hr/>

                    <FormGroup validationState={this.getAddressValidationState('country')}>
                        <ControlLabel>Country<span className="required">*</span></ControlLabel>
                        <CountryDropdown
                            classes="form-control"
                            value={this.state.country}
                            onChange={(val) => this.selectCountry(val)}
                        />
                        <FormControl.Feedback />
                        {(!this.state.country.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getAddressValidationState('state')}>
                        <ControlLabel>State/Province<span className="required">*</span></ControlLabel>
                        <RegionDropdown
                            classes="form-control"
                            country={this.state.country}
                            value={this.state.state}
                            onChange={(val) => this.selectRegion(val)}
                        />
                        <FormControl.Feedback />
                        {(!this.state.state.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getAddressValidationState('city', true)}>
                        <ControlLabel>City<span className="required">*</span></ControlLabel>
                        <FormControl
                            type="text"
                            value={this.state.city}
                            placeholder="City"
                            onChange={(event) => {this.setState({ city: event.target.value })}}
                            />
                        <FormControl.Feedback />
                        {(!this.state.city.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                        {this.state.city.length > 0 && this.checkNumber(this.state.city) && <HelpBlock>City only accepts alphabetical letters</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getAddressValidationState('address_line1')}>
                        <ControlLabel>Address line 1<span className="required">*</span></ControlLabel>
                        <FormControl
                            type="text"
                            value={this.state.address_line1}
                            placeholder="Address line 1"
                            onChange={(event) => {this.setState({ address_line1: event.target.value })}}
                        />
                        <FormControl.Feedback />
                        {(!this.state.address_line1.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                    </FormGroup>

                    <FormGroup>
                        <ControlLabel>Address line 2</ControlLabel>
                        <FormControl
                            type="text"
                            value={this.state.address_line2}
                            placeholder="Address line 2"
                            onChange={(event) => {this.setState({ address_line2: event.target.value })}}
                        />
                    </FormGroup>

                    <FormGroup validationState={this.getZipcodeValidationState()}>
                        <ControlLabel>Zip/Postal Code<span className="required">*</span></ControlLabel>
                        <FormControl
                            type="text"
                            value={this.state.zipCode}
                            placeholder="Zip Code"
                            onChange={(event) => {this.setState({ zipCode: event.target.value })}}
                        />
                        <FormControl.Feedback />
                        {(!this.state.zipCode.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                        { this.state.zipCode.length > 12 && <HelpBlock>Zip code should contain maximum 12 characters</HelpBlock>}
                    </FormGroup>

                    <FormGroup validationState={this.getAddressValidationState('phoneNumber')}>
                        <ControlLabel>Phone Number<span className="required">*</span></ControlLabel>
                        <FormControl
                            type="text"
                            value={this.state.phoneNumber}
                            placeholder="Phone Number"
                            onChange={(event) => this.validateNumber(event.target.value)}
                        />
                        <FormControl.Feedback />
                        {(!this.state.phoneNumber.length && this.state.formSubmit) && <p className='last-error'>Required</p>}
                    </FormGroup>

                    {this.state.error && <p className="text-error text-center">{this.state.error}</p>}

                    <Button
                        className="signup-btn pull-right"
                        disabled={isLoading}
                        type="submit">Sign Up {isLoading ? <i className="fa fa-spinner fa-spin"></i> : ''}</Button>
                </form>
            </div>
        );
    }
}

export default Signup;


