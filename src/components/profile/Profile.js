import React, { Component } from 'react';
import { FormGroup, ControlLabel, FormControl, Button, HelpBlock } from 'react-bootstrap';
import { CountryDropdown,RegionDropdown } from 'react-country-region-selector';
import "./Profile.css";
import Header from '../header/Header';
import Footer from '../footer/Footer';
import UserService from "../../services/UserService";
import { USER } from "../../utils/Constant";
import Cookies from 'universal-cookie';
import Toast from "../../utils/toast";
const cookies = new Cookies();
var $ = window.jQuery;

class Profile extends Component {
    constructor(props, context) {
        super(props, context);

        this.state = {
            firstName: '',
            lastName: '',
            email: '',
            username: '',
            newEmail: '',
            password: '',
            newPassword: '',
            cnfpassword: '',
            isLoading: false,
            emailAlreadyExist:false,
            formSubmit: false,
            changeProfile: true,
            changePassword: false,
            address_line1: '',
            address_line2: '',
            country: '',
            state: '',
            city: '',
            zipCode: '',
            phoneNumber: ''
        };

        this.getButton = this.getButton.bind(this);
    }

    componentDidMount() {
        let user = cookies.get(USER);

        this.setState({
            id: user.id,
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email,
            username: user.userName,
            newEmail: user.email,
            address_line1: user.address_line1 || '',
            address_line2 : user.address_line2 || '',
            country : user.country || '',
            state : user.state || '',
            city : user.city || '',
            zipCode: user.zipCode || '',
            phoneNumber: user.phoneNumber || ''
        });
    }

    getFirstNameValidationState() {
        if(!this.state.changeProfile) return;
        const length = this.state.firstName.length;
        if(this.state.formSubmit && !length) return 'error';
        else if(length > 25) return 'error';
        else if(length && this.checkNumber(this.state.firstName)) return 'error';
        else if(length && this.checkSpecialCharFLName(this.state.firstName)) return 'error';
        else if (length > 0 && length < 25) return 'success';
    }

    getLastNameValidationState() {
        if(!this.state.changeProfile) return;
        const length = this.state.lastName.length;
        if(this.state.formSubmit && !length) return 'error';
        else if(length > 25) return 'error';
        else if(length && this.checkNumber(this.state.lastName)) return 'error';
        else if(length && this.checkSpecialCharFLName(this.state.lastName)) return 'error';
        else if (length > 0 && length < 25) return 'success';
    }

    /****************     Email Validation       **********************/
    validateEmail(email) {
        if(email && email.length) {
            var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(String(email).toLowerCase());
        }
        return true;
    }

    getAddressValidationState(model, isCheckNumber) {
        if(!this.state[model].length && this.state.formSubmit) return 'error';
        else if(isCheckNumber && this.state[model].length && this.checkNumber(this.state[model])) return 'error';
        else if(this.state[model].length > 0) return 'success';
    }

    getZipcodeValidationState() {
        let length = this.state.zipCode.length;
        if(!length && this.state.formSubmit) return 'error';
        else if(length > 12) return 'error';
        else if(length > 0) return 'success';
    }

    getEmailValidationState() {
        if(!this.state.changeProfile) return;
        const length = this.state.newEmail.length;
        if (!length && this.state.formSubmit) return 'error';
        else if(!this.validateEmail(this.state.newEmail)) return 'error';
        else if (this.state.emailAlreadyExist) return 'error';
        else if (length > 0 && this.validateEmail(this.state.newEmail) && !this.state.emailAlreadyExist) return 'success';
    }

    isEmailAvailable() {
        let email = this.state.newEmail;
        if(email === this.state.email) {
            this.setState({emailAlreadyExist: false});
        }
        else if (email.length && this.validateEmail(email)) {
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

    getPasswordValidationState(model) {
        const length = this.state[model].length;
        if (length >= 8) {
            if(this.state.password === this.state.newPassword && model === 'newPassword') return 'error';
            return 'success';
        }
        else if (length > 0) return 'error';
        else if(this.state.formSubmit) return 'error';
    }

    getNewPasswordValidationState(){
        if(this.state.newPassword.length >= 8) {
            if(this.state.password === this.state.newPassword) return 'error';
            else return 'success';
        }
    }

    getCnfPasswordValidationState(){
        if(this.state.cnfpassword.length) {
            if(this.state.cnfpassword !== this.state.newPassword) return 'error';
            else return 'success';
        }
    }

    selectRegion (val) {
        this.setState({ state: val });
    }

    selectCountry(val) {
        this.setState({country: val});
    }

    back() {
        this.props.history.push('/');
    }

    updatePassword(e) {
        e.preventDefault();
        this.setState({
            formSubmit: true
        });
        let { id, password, newPassword, cnfpassword } = this.state;
        if(password.length === 0) return;
        else if(newPassword.length === 0 || newPassword !== cnfpassword) return;
        else if(password === newPassword) return;
        this.setState({
            isLoading: true,
            error: false
        });

        var payload = {
            id,
            password,
            newPassword
        };

        UserService.changePassword(payload)
            .then((response) => {
                this.setState({
                    isLoading: false,
                    changePassword: false,
                    formSubmit: false,
                    password: '',
                    newPassword: '',
                    cnfpassword: ''
                });
                this.toast.showToast("success", "Your password changed successfully");
            })
            .catch((error) => {
                this.setState({
                    isLoading: false
                });
                this.toast.showToast("error", error.response ? error.response.data : "Server error");
            });
    }

    checkNumber(text) {
        return /\d/.test(text);
    }

    checkSpecialChar(text) {
        let format = /[ !@#$%^&*()+=\[\]{};':"\\|,.<>\/?]/;
        return format.test(text);
    }

    checkSpecialCharFLName(text) {
        let format = /[!@#$%^&*()+=\[\]{};':"\\|,.<>\/?]/;
        return format.test(text);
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

    submit(e){
        e.preventDefault();
        this.setState({
            formSubmit: true,
            error: false
        });
        let { id, firstName, lastName, email,newEmail, emailAlreadyExist,address_line1,address_line2,country ,state,city,zipCode,phoneNumber} = this.state;
        if(!firstName.length || firstName.length > 25) return this.scrollToError();
        else if(!lastName.length || lastName.length > 25) return this.scrollToError();
        else if(!newEmail.length || !this.validateEmail(email) || emailAlreadyExist) return this.scrollToError();
        else if(this.checkSpecialCharFLName(firstName)) return this.scrollToError();
        else if(this.checkNumber(firstName)) return this.scrollToError();
        else if(this.checkSpecialCharFLName(lastName)) return this.scrollToError();
        else if(this.checkNumber(lastName)) return this.scrollToError();
        else if(this.checkNumber(city)) return this.scrollToError();
        else if(!zipCode.length || zipCode.length > 12) return this.scrollToError();
        else if(!address_line1.length || !country.length || !state.length || !city.length || !zipCode.length || !phoneNumber.length) return this.scrollToError();

        this.setState({
            isLoading: true
        });

        var payload = {
            id,
            firstName,
            lastName,
            email:newEmail,
            newEmail,
            address_line1,
            address_line2 ,
            country,
            state,
            city,
            zipCode,
            phoneNumber
        };

        UserService.updateUser(payload)
            .then((response) => {
                cookies.set(USER, response.data);
                this.setState({
                    isLoading: false,
                    changeProfile: true,
                    formSubmit: false
                });
                this.toast.showToast("success", "Your profile updated successfully");
            })
            .catch((error) => {
                this.setState({
                    isLoading: false
                });
                this.toast.showToast("error", error.response ? error.response.data : "Server error");
            });
    }

    getButton() {
        const { isLoading, changePassword, changeProfile } = this.state;

        if(changePassword) {
            return (
                <div>
                    <Button
                        className="profile-btn pull-right"
                        disabled={isLoading}
                        onClick={this.updatePassword.bind(this)}
                        type="button">Save {isLoading && <i className="fa fa-spinner fa-spin"></i>}</Button>
                    <Button
                        className="profile-btn back-btn pull-right"
                        disabled={isLoading}
                        onClick={() => {this.setState({
                            changePassword: false,
                            password: '',
                            newPassword: '',
                            cnfpassword: ''
                        })}}
                        type="button">Cancel</Button>
                </div>
            )
        }
        if(changeProfile) {
           return (
               <div>
                   <Button
                       className="profile-btn pull-right"
                       disabled={isLoading}
                       onClick={this.submit.bind(this)}
                       type="button">Update {isLoading && <i className="fa fa-spinner fa-spin"></i>}</Button>
                   <Button
                       className="profile-btn back-btn pull-right"
                       disabled={isLoading}
                       onClick={this.back.bind(this)}

                       type="button">Cancel</Button>
               </div>
           )
        }
        return (
            <div>
                <Button
                    className="profile-btn pull-right"
                    onClick={() => {this.setState({ changeProfile: true }); $("#ddlRegion").prop("disabled", false);}}
                    type="button">Edit</Button>
                <Button
                    className="profile-btn back-btn pull-right"
                    disabled={isLoading}
                    onClick={this.back.bind(this)}
                    type="button">Back</Button>
            </div>
        )

    }

    render() {
        const { isLoading, changeProfile, username, firstName, lastName, newEmail, emailAlreadyExist, changePassword, formSubmit } = this.state;

        return (
            <div id="profile">
                <div className="page-bg">
                    <Header isLogin={true} history={this.props.history}/>
                    <Toast ref={instance => { this.toast = instance; }} />
                    <form className="form-profile">
                        <div className="row">
                            <h2 className="form-profile-heading pull-left">Account Details</h2>
                            {!changePassword && <Button
                                disabled={isLoading}
                                className="profile-btn changepassword-btn pull-right"
                                onClick={() => this.setState({ changePassword: true })}
                                type="button">Change Password</Button>}
                        </div>
                        {
                            changePassword ?
                                <div>
                                    <FormGroup validationState={this.getPasswordValidationState('password')}>
                                        <ControlLabel>Old Password<span className="required">*</span></ControlLabel>
                                        <FormControl
                                            type="password"
                                            value={this.state.password}
                                            placeholder="Password"
                                            onChange={(event) => {this.setState({ password: event.target.value })}}
                                        />
                                        <FormControl.Feedback />
                                        {this.state.password.length > 0 && this.state.password.length < 8 && <HelpBlock>Password length must be 8 digits</HelpBlock>}
                                    </FormGroup>

                                    <FormGroup validationState={this.getPasswordValidationState('newPassword')}>
                                        <ControlLabel>New Password<span className="required">*</span></ControlLabel>
                                        <FormControl
                                            type="password"
                                            value={this.state.newPassword}
                                            placeholder="Password"
                                            onChange={(event) => {this.setState({ newPassword: event.target.value })}}
                                        />
                                        <FormControl.Feedback />
                                        {this.state.newPassword.length > 0 && this.state.newPassword.length < 8 && <HelpBlock>Password length must be 8 digits</HelpBlock>}
                                        {this.getNewPasswordValidationState() === "error" && <HelpBlock>Old and New password are same</HelpBlock>}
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
                                        {this.state.cnfpassword.length > 0 && this.getCnfPasswordValidationState() === "error" && <p className='last-error'>Passwords does not match</p>}
                                    </FormGroup>
                                </div> :
                                <div>

                                    <FormGroup>
                                        <ControlLabel>User Name</ControlLabel>
                                        <FormControl
                                            disabled={true}
                                            type="text"
                                            value={username}
                                        />
                                        <FormControl.Feedback />
                                    </FormGroup>
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <FormGroup validationState={this.getFirstNameValidationState()}>
                                                <ControlLabel>First Name<span className="required">*</span></ControlLabel>
                                                <FormControl
                                                    disabled={!changeProfile}
                                                    type="text"
                                                    value={firstName}
                                                    placeholder="First Name"
                                                    onChange={(event) => {this.setState({ firstName: event.target.value })}}
                                                />
                                                <FormControl.Feedback />
                                                {(!firstName.length && formSubmit) && <HelpBlock>Required</HelpBlock>}
                                                {firstName.length > 0 && this.checkNumber(firstName) && <HelpBlock>First name only accepts alphabetical letters</HelpBlock>}
                                                {firstName.length > 0 && this.checkSpecialCharFLName(firstName) && <HelpBlock>First name contains certain characters that aren't allowed</HelpBlock>}
                                                {firstName.length > 25 && <HelpBlock>maximum length is 25 character</HelpBlock>}
                                            </FormGroup>
                                        </div>
                                        <div className="col-sm-6">
                                            <FormGroup validationState={this.getLastNameValidationState()}>
                                                <ControlLabel>Last Name<span className="required">*</span></ControlLabel>
                                                <FormControl
                                                    disabled={!changeProfile}
                                                    type="text"
                                                    value={lastName}
                                                    placeholder="Last Name"
                                                    onChange={(event) => {this.setState({ lastName: event.target.value })}}
                                                />
                                                <FormControl.Feedback />
                                                {(!lastName.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                                                {lastName.length > 0 && this.checkNumber(lastName) && <HelpBlock>Last name only accepts alphabetical letters</HelpBlock>}
                                                {lastName.length > 0 && this.checkSpecialCharFLName(lastName) && <HelpBlock>Last name contains certain characters that aren't allowed</HelpBlock>}
                                                {lastName.length > 25 && <HelpBlock>maximum length is 25 character</HelpBlock>}
                                            </FormGroup>
                                        </div>
                                    </div>

                                    <FormGroup validationState={this.getEmailValidationState()}>
                                        <ControlLabel>Email<span className="required">*</span></ControlLabel>
                                        <FormControl
                                            disabled={!changeProfile}
                                            type="text"
                                            value={newEmail}
                                            placeholder="Email"
                                            onChange={(event) => {this.setState({ newEmail: event.target.value })}}
                                            onBlur={this.isEmailAvailable.bind(this)}
                                        />
                                        <FormControl.Feedback />
                                        {(!this.state.newEmail.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                                        {!this.validateEmail(this.state.newEmail) &&  <HelpBlock>Invalid email address</HelpBlock>}
                                        {emailAlreadyExist && <HelpBlock>Email already exists</HelpBlock>}
                                    </FormGroup>
                                    <FormGroup validationState={this.getAddressValidationState('country')}>
                                        <ControlLabel>Country<span className="required">*</span></ControlLabel>
                                        <CountryDropdown
                                            disabled={!changeProfile}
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
                                            id="ddlRegion"
                                            disabled={!changeProfile}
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
                                            disabled={!changeProfile}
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
                                            disabled={!changeProfile}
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
                                            disabled={!changeProfile}
                                            value={this.state.address_line2}
                                            placeholder="Address line 2"
                                            onChange={(event) => {this.setState({ address_line2: event.target.value })}}
                                        />
                                    </FormGroup>

                                    <FormGroup validationState={this.getZipcodeValidationState()}>
                                        <ControlLabel>Zip/Postal Code<span className="required">*</span></ControlLabel>
                                        <FormControl
                                            type="text"
                                            disabled={!changeProfile}
                                            value={this.state.zipCode}
                                            placeholder="Zip Code"
                                            onChange={(event) => {this.setState({ zipCode: event.target.value })}}
                                        />
                                        <FormControl.Feedback />
                                        {(!this.state.zipCode.length && this.state.formSubmit) && <HelpBlock>Required</HelpBlock>}
                                        {this.state.zipCode.length > 12 && <HelpBlock>Zip code should contain maximum 12 characters</HelpBlock>}
                                    </FormGroup>

                                    <FormGroup validationState={this.getAddressValidationState('phoneNumber')}>
                                        <ControlLabel>Phone Number<span className="required">*</span></ControlLabel>
                                        <FormControl
                                            type="text"
                                            disabled={!changeProfile}
                                            value={this.state.phoneNumber}
                                            placeholder="Phone Number"
                                            onChange={(event) => this.validateNumber(event.target.value)}
                                        />
                                        <FormControl.Feedback />
                                        {(!this.state.phoneNumber.length && this.state.formSubmit) && <p className='last-error'>Required</p>}
                                    </FormGroup>
                                </div>
                        }
                        {this.getButton()}
                    </form>
                </div>
                <Footer />
            </div>
        );
    }
}

export default Profile;
