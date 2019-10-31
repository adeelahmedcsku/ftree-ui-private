import React, { Component } from 'react';
import { Button, Modal } from 'react-bootstrap';
import './Main.css';
import { loadTree, draw, zoom, search, changeTheme, changeFilter, moveNext, clear, saveTree, rpanels, personChanged } from '../tree/Tree';
import Header from '../header/Header';
import Footer from '../footer/Footer';
import Cookies from "universal-cookie";
import FamilyTreeService from "../../services/FamilyTreeService";
import Toast from "../../utils/toast";
import {USER, SEARCHNODE, TOKEN} from "../../utils/Constant";
import AdminUserGuide from '../helpGuide/adminGuide/AdminUserGuide';
import BasicUserGuide from '../helpGuide/basicUserGuide/BasicUserGuide';

var $ = window.jQuery;
const cookies = new Cookies();

class Main extends Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            imgSrc: require('../../images/avatar.png'),
            username:'',
            isLoading: false,
            formSubmit:false,
            error:'',
            isHelpModalShow: false,
            isAdmin: false
        };

        this.ImageClick = this.ImageClick.bind(this);
        this.initInvite = this.initInvite.bind(this);
        this.removeImage = this.removeImage.bind(this);
        this.componentCleanup = this.componentCleanup.bind(this);
        this.showHelp = this.showHelp.bind(this);
        this.hideHelp = this.hideHelp.bind(this);
    }

    componentCleanup(event) {
        if (personChanged.length) {
            let returnValue = "You'll lose your data!";
            event.returnValue = returnValue;
            return returnValue;
        }
    }

    componentWillUnmount() {
        window.removeEventListener('beforeunload', this.componentCleanup);
    }

    componentDidMount() {
        window.addEventListener('beforeunload', this.componentCleanup);
        let user = cookies.get(USER);
        let nodeid = cookies.get(SEARCHNODE) || '';
        if(!user) {
            cookies.remove(TOKEN);
            cookies.remove(USER);
            this.props.history.push('/signin');
        }
        else {
            this.setState({
                username: user.firstName +" "+ user.lastName,
                isAdmin: user.admin
            });

            loadTree(user, nodeid);
            cookies.remove(SEARCHNODE);
        }
    }

    initInvite() {
        $('#txtToEmail').val('');
        $('#txtExtraMsg').val('');
        rpanels();
    }

    getEmailValidationState() {
        if((this.state.formSubmit)) {
            if(!this.validateEmail(this.state.email)) return 'error';
            return this.state.email.length > 0 ? 'success' : 'error';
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

    fileChangedHandler(event) {

        let fileInput = document.getElementById("fileUpload");
        let files = event.target.files;
        const allowedExtension = [".jpeg", ".jpg", ".jpe", ".jfif", ".jif", ".png"];

        if (FileReader && files && files.length) {
            let isAllowed = allowedExtension.some(element => {
                return files[0].name.toLowerCase().endsWith(element);
            });
            if(isAllowed) {
                let FileSize = files[0].size / 1024 / 1024; // in MB
                if(FileSize <= 2) {
                    let fr = new FileReader();
                    fr.onload = function () {
                        document.getElementById('modaledchange').src = fr.result;
                        let nodeid = $('#findex').text();
                        let node = $('#' + nodeid);
                        node.data('newphoto', fr.result);
                    };
                    fr.readAsDataURL(files[0]);
                }
                else {
                    fileInput.value = "";
                    alert("File size exceeds 2 MB.");
                }
            }
            // Not supported
            else {
                fileInput.value = "";
                alert("Unsupported file selected.");
            }
        }

   }

    ImageClick() {
        $('#fileUpload').trigger('click');
    }

    removeImage(){
        let nodeid = $('#findex').text();
        let node = $('#' + nodeid);
        if(node.data('photo') !== '') {
            this.setState({
                imgSrc: require('../../images/avatar.png')
            });
            document.getElementById('modaledchange').src = require('../../images/avatar.png');
            document.getElementById('deleteImage').style.visibility = "hidden";
            node.data('newphoto', '');
        }
    }

    sendInvite(e){
        e.preventDefault();
        this.setState({
            formSubmit: true,
            error: false
        });

        let to = $('#txtTo').val();
        let link= $('#txtLink').val();
        let extraMsg= $('#txtExtraMsg').val();
        let email= $('#txtToEmail').val();

        let { username, isEmailValid } = this.state;

        if(!email || !username) return;

        if(!this.validateEmail(email)){
            this.setState({
                isLoading: false,
                error:true
            });
        }
        else {
            this.setState({
                isLoading: true
            });
            let payload = {
                to,
                link,
                email,
                username,
                extraMsg
            };

            FamilyTreeService.inviteLink(payload)
                .then((response) => {
                    this.setState({
                        isLoading: false,
                        formSubmit: false
                    });
                    $('#txtToEmail').val('');
                    $('#txtExtraMsg').val('');
                    this.toast.showToast("success", response.data);
                })
                .catch((error) => {
                    this.setState({
                        isLoading: false
                    });
                    this.toast.showToast("error", error.response ? error.response.data : "Server error");
                });
        }
    }

    showHelp() {
        this.setState({ isHelpModalShow: true });
    }

    hideHelp() {
        this.setState({ isHelpModalShow: false });
    }

    render() {
        const { index, direction, username, isLoading ,isEmailValid, isAdmin } = this.state;

        function createMarkup() {
            if(isAdmin) {
                return {__html: AdminUserGuide};
            }
            return {__html: BasicUserGuide};
        }

        return (
            <div id="dashboard">
                <Header isLogin={true} isTree={true} history={this.props.history}/>
                <Toast ref={instance => { this.toast = instance; }} />
                <div id="tcontainer">
                    <div id="dinfo">
                        <span id="findex" style={{ display: 'none' }}></span>
                        <span id="fseindex" style={{ display: 'none' }}></span>
                        <span id="fteindex" style={{ display: 'none' }}></span>
                        <span id="fid" style={{ display: 'none' }}>0</span>
                        <span id="postop" style={{ display: 'none' }}></span>
                        <span id="posleft" style={{ display: 'none' }}></span>
                        <div id="vinfo" style={{ display: 'none' }}></div>
                    </div>
                    <div id="vcart">
                        <div className="vcart-inner chart-demo" id="chart-demo">
                        </div>
                        <div className="clear"></div>
                    </div>
                    <Footer isAdmin={isAdmin} isTree={true} showHelp={this.showHelp} />
                </div>
                <Modal
                    id="footer"
                    className="help-modal"
                    show={this.state.isHelpModalShow}
                    onHide={this.hideHelp}
                    container={this}
                    aria-labelledby="contained-modal-title"
                >
                    <Modal.Header closeButton>
                        <Modal.Title id="contained-modal-title">
                            Help Guide
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className='help-frame' dangerouslySetInnerHTML={createMarkup()} />;
                    </Modal.Body>
                </Modal>
                <div className="modal fade" id="change-in-info" tabIndex="-1" role="dialog"
                     aria-labelledby="myModalLabel" aria-hidden="true">
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                Change In Info
                            </div>
                            <div className="modal-body">
                                <table className="table">
                                    <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>User Name</th>
                                        <th>Property</th>
                                        <th>Old Value</th>
                                        <th>New Value</th>
                                        <th colSpan={2}>Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody id="change-info-tbody"></tbody>
                                </table>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-default" data-dismiss="modal">Cancel</button>
                                <a className="btn btn-danger btn-reject-all-changes">Reject All</a>
                                <a className="btn btn-success btn-approve-all-changes">Approve All</a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="modal fade" id="confirm-delete" tabIndex="-1" role="dialog"
                     aria-labelledby="myModalLabel" aria-hidden="true">
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                Confirm Delete
                            </div>
                            <div className="modal-body">
                                Are you sure to delete this person? This would also delete the child nodes as well.
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-default" data-dismiss="modal">Cancel</button>
                                <a className="btn btn-danger btn-ok">Delete</a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="modal fade" id="confirm-user-node-delete" tabIndex="-1" role="dialog"
                     aria-labelledby="myModalLabel" aria-hidden="true">
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                Confirm Delete
                            </div>
                            <div className="modal-body">
                                Are you sure to delete this person? This would also delete the child nodes as well.
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-default" data-dismiss="modal">Cancel</button>
                                <a className="btn btn-danger btn-ok">Delete</a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="modal fade" id="confirm-approve" tabIndex="-1" role="dialog"
                     aria-labelledby="myModalLabel" aria-hidden="true">
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                Approve Person
                            </div>
                            <div className="modal-body">
                                You want to approve all child of this person or only this person?
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-default single-approve">Approve only this person</button>
                                <a className="btn btn-primary all-approve">Approve this person and all child</a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="modal fade" data-backdrop="static" id="confirm-reject" tabIndex="-1" role="dialog"
                     aria-labelledby="myModalLabel" aria-hidden="true">
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                Confirm Reject
                            </div>
                            <div className="modal-body">
                                Are you sure to reject this person? This would also reject the child nodes as well.
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-default" data-dismiss="modal">Cancel</button>
                                <a className="btn btn-danger btn-ok">Yes</a>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="modal fade" id="cModal">
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                    <span aria-hidden="true">&times;</span></button>
                                <h4 id="aheading" className="modal-title" style={{ wordBreak: "break-word" }}></h4>
                            </div>
                            <div id="lcatform">
                                <div className="item" id="modaltopnav">
                                    <nav className="navbar navbar-inverse" role="navigation">
                                        <div className="navbar-header">
                                            <button type="button" className="navbar-toggle" data-toggle="collapse"
                                                    data-target="#bs-example-navbar-collapse-1">
                                                <span className="sr-only">Toggle navigation</span>
                                                <span className="icon-bar"></span>
                                                <span className="icon-bar"></span>
                                                <span className="icon-bar"></span>
                                            </button>
                                        </div>
                                        <div className="collapse navbar-collapse" id="rnav">
                                            <ul className="nav navbar-nav">
                                                <li id="modalp1" className="active"><a id="_parentOptions" href="#">Add
                                                    Parent</a></li>
                                                <li id="modalp2"><a id="_partnerOptions" href="#">Add Spouse</a></li>
                                                <li id="modalp3"><a id="_siblingOptions" href="#">Add Brother /
                                                    Sister</a></li>
                                                <li id="modalp4"><a id="_childOptions" href="#">Add Child</a></li>
                                                <li id="modalp5"><a id="_inviteOptions" href="#inviteLink">Invite</a></li>
                                            </ul>
                                        </div>
                                    </nav>
                                </div>
                                <div className="pd_5" id="einfo">
                                    <form id="modalfrm">
                                        <div id="modalmsg"></div>
                                        <div id="modalemode">
                                            <ul className="nav nav-tabs">
                                                <li className="active"><a href="#personal" data-toggle="tab">Personal</a></li>
                                                <li><a href="#contact" data-toggle="tab">Contact</a></li>
                                                <li><a href="#biographical" data-toggle="tab">Biographical</a></li>
                                            </ul>
                                            <div className="tab-content">
                                                <div className="tab-pane active" id="personal">
                                                    <div className="row item_pad">
                                                        <div className="col-lg-3">
                                                            <div className="pd_5" id="modaledthumb">
                                                                <div id="_tThumb" className="vd"
                                                                     style={{ width:100 }}>
                                                                    <a href="#" title="user profile">
                                                                        <img className="img-rounded"
                                                                             id="modaledchange"
                                                                             src={this.state.imgSrc}
                                                                             style={{ width:100, height:100, minWidth: 100, minHeight: 100 }}
                                                                             alt="Profile Photo"
                                                                             onClick={this.ImageClick}
                                                                          />
                                                                        <input type="file" accept=".jpeg, .jpg, .jpe, .jfif, .jif, .png" id="fileUpload" ref={fileInput => this.fileInput = fileInput} onChange={this.fileChangedHandler.bind(this)} className="hidden"></input>
                                                                    </a>
                                                                    <div className="dur mini-text ui-corner-all"
                                                                         style={{ bottom: 14, right: 0, display: 'none' }}>
                                                                        <a id="tchange" className="xxmedium-text" onClick={this.ImageClick}
                                                                           title="update photo"><span
                                                                            className=" glyphicon glyphicon-plus-sign white"></span></a>
                                                                    </div>
                                                                    <div className="dur mini-text ui-corner-all" id="deleteImage"
                                                                         style={{ bottom: 'auto', right: 0, display: 'none', top: 0 }}>
                                                                        <a id="tchange" className="xxmedium-text" onClick={this.removeImage}
                                                                           title="update photo"><span
                                                                            className=" glyphicon glyphicon-trash white"></span></a>
                                                                    </div>
                                                                    <p style={{ fontSize:10, width: 100, textAlign: 'center' }}>Max File Size: 2MB</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="col-lg-9">
                                                            <div className="form-horizontal" role="form">
                                                                <fieldset>
                                                                    <div className="form-group">
                                                                        <label htmlFor="txt_fname"
                                                                               className="col-lg-3 control-label input-xs">First
                                                                            Name:</label>
                                                                        <div className="col-lg-7">
                                                                            <input type="text" id="txt_fname"
                                                                                   className="form-control input-sm"
                                                                                   name="txt_fname"
                                                                                   placeholder="Enter First Name" />
                                                                        </div>
                                                                    </div>
                                                                    <div className="form-group">
                                                                        <label htmlFor="txt_sname"
                                                                               className="col-lg-3 control-label input-sm">Surname:</label>
                                                                        <div className="col-lg-7">
                                                                            <input type="text" id="txt_sname"
                                                                                   className="form-control input-sm"
                                                                                   name="txt_sname"
                                                                                   placeholder="Enter Surname" />
                                                                        </div>
                                                                    </div>
                                                                    <div className="form-group" id="gender-edit">
                                                                        <label htmlFor="txt_sname"
                                                                               className="col-lg-3 control-label input-sm">Gender:</label>
                                                                        <div className="col-lg-7">
                                                                            <label className="radio-inline">
                                                                                <input type="radio" name="gender"
                                                                                       id="modalckmale"
                                                                                       value="male" /> Male
                                                                            </label>
                                                                            <label className="radio-inline">
                                                                                <input type="radio" name="gender"
                                                                                       id="modalckfemale"
                                                                                       value="female" /> Female
                                                                            </label>
                                                                        </div>
                                                                    </div>
                                                                    <div className="form-group">
                                                                        <label htmlFor="txt_sname"
                                                                               className="col-lg-3 control-label input-sm">Birth
                                                                            Date:</label>
                                                                        <div className="col-lg-7">
                                                                            <div className="form-inline">
                                                                                <div className="form-group">
                                                                                    <label className="sr-only"
                                                                                           htmlFor="exampleInputEmail3">Enter
                                                                                        Month</label>
                                                                                    <select id="dbirthmon"
                                                                                            name="dbirthmon"
                                                                                            className="form-control input-sm"
                                                                                            style={{ width:80 }}>
                                                                                        <option value=""></option>
                                                                                    </select>
                                                                                </div>
                                                                                <div className="form-group">
                                                                                    <label className="sr-only"
                                                                                           htmlFor="exampleInputPassword3">Enter
                                                                                        Day</label>
                                                                                    <select id="dbirthday"
                                                                                            name="dbirthday"
                                                                                            className="form-control input-sm"
                                                                                            style={{ width:80 }}>
                                                                                        <option value=""></option>
                                                                                        <option value="01">01
                                                                                        </option>
                                                                                        <option value="02">02
                                                                                        </option>
                                                                                        <option value="03">03
                                                                                        </option>
                                                                                        <option value="04">04
                                                                                        </option>
                                                                                        <option value="05">05
                                                                                        </option>
                                                                                        <option value="06">06
                                                                                        </option>
                                                                                        <option value="07">07
                                                                                        </option>
                                                                                        <option value="08">08
                                                                                        </option>
                                                                                        <option value="09">09
                                                                                        </option>
                                                                                        <option value="10">10
                                                                                        </option>
                                                                                        <option value="11">11
                                                                                        </option>
                                                                                        <option value="12">12
                                                                                        </option>
                                                                                        <option value="13">13
                                                                                        </option>
                                                                                        <option value="14">14
                                                                                        </option>
                                                                                        <option value="15">15
                                                                                        </option>
                                                                                        <option value="16">16
                                                                                        </option>
                                                                                        <option value="17">17
                                                                                        </option>
                                                                                        <option value="18">18
                                                                                        </option>
                                                                                        <option value="19">19
                                                                                        </option>
                                                                                        <option value="20">20
                                                                                        </option>
                                                                                        <option value="21">21
                                                                                        </option>
                                                                                        <option value="22">22
                                                                                        </option>
                                                                                        <option value="23">23
                                                                                        </option>
                                                                                        <option value="24">24
                                                                                        </option>
                                                                                        <option value="25">25
                                                                                        </option>
                                                                                        <option value="26">26
                                                                                        </option>
                                                                                        <option value="27">27
                                                                                        </option>
                                                                                        <option value="28">28
                                                                                        </option>
                                                                                        <option value="29">29
                                                                                        </option>
                                                                                        <option value="30">30
                                                                                        </option>
                                                                                        <option value="31">31
                                                                                        </option>
                                                                                    </select>
                                                                                </div>
                                                                                <div className="form-group">
                                                                                    <label className="sr-only"
                                                                                           htmlFor="exampleInputPassword3">Enter
                                                                                        Year</label>
                                                                                    <select id="dbirthyr"
                                                                                            name="dbirthyr"
                                                                                            className="form-control input-sm"
                                                                                            style={{ width:80 }}>
                                                                                        <option value=""></option>
                                                                                    </select>
                                                                                </div>
                                                                                <div className="form-group"  style={{ display: 'none' }}>
                                                                                    <input type="text"
                                                                                           id="createdby"
                                                                                           name="createdby"
                                                                                    />
                                                                                    <input type="text"
                                                                                           id="lastmodifiedby"
                                                                                           name="lastmodifiedby"
                                                                                    />
                                                                                    <input type="text"
                                                                                           id="isapproved"
                                                                                           name="isapproved"
                                                                                    />
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="form-group">
                                                                        <div className="col-sm-offset-2 col-sm-10">
                                                                            <div className="checkbox">
                                                                                <label>
                                                                                    <input id="chkliving"
                                                                                           name="chkliving"
                                                                                           type="checkbox"
                                                                                           onChange={() => {}}/> This person is
                                                                                    living
                                                                                </label>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="form-group"
                                                                         style={{ display: 'none' }} id='modaledeath'>
                                                                        <label htmlFor="txt_sname"
                                                                               className="col-lg-3 control-label input-sm">Death
                                                                            Date:</label>
                                                                        <div className="col-lg-7">
                                                                            <div className="form-inline">
                                                                                <div className="form-group">
                                                                                    <label className="sr-only"
                                                                                           htmlFor="exampleInputEmail3">Enter
                                                                                        Month</label>
                                                                                    <select id="ddeathmon"
                                                                                            name="ddeathmon"
                                                                                            className="form-control input-sm"
                                                                                            style={{ width: 80 }}>
                                                                                        <option value=""></option>
                                                                                    </select>
                                                                                </div>
                                                                                <div className="form-group">
                                                                                    <label className="sr-only"
                                                                                           htmlFor="exampleInputPassword3">Enter
                                                                                        Day</label>
                                                                                    <select id="ddeathday"
                                                                                            name="ddeathday"
                                                                                            className="form-control input-sm"
                                                                                            style={{ width: 80 }}>
                                                                                        <option value=""></option>
                                                                                        <option value="01">01
                                                                                        </option>
                                                                                        <option value="02">02
                                                                                        </option>
                                                                                        <option value="03">03
                                                                                        </option>
                                                                                        <option value="04">04
                                                                                        </option>
                                                                                        <option value="05">05
                                                                                        </option>
                                                                                        <option value="06">06
                                                                                        </option>
                                                                                        <option value="07">07
                                                                                        </option>
                                                                                        <option value="08">08
                                                                                        </option>
                                                                                        <option value="09">09
                                                                                        </option>
                                                                                        <option value="10">10
                                                                                        </option>
                                                                                        <option value="11">11
                                                                                        </option>
                                                                                        <option value="12">12
                                                                                        </option>
                                                                                        <option value="13">13
                                                                                        </option>
                                                                                        <option value="14">14
                                                                                        </option>
                                                                                        <option value="15">15
                                                                                        </option>
                                                                                        <option value="16">16
                                                                                        </option>
                                                                                        <option value="17">17
                                                                                        </option>
                                                                                        <option value="18">18
                                                                                        </option>
                                                                                        <option value="19">19
                                                                                        </option>
                                                                                        <option value="20">20
                                                                                        </option>
                                                                                        <option value="21">21
                                                                                        </option>
                                                                                        <option value="22">22
                                                                                        </option>
                                                                                        <option value="23">23
                                                                                        </option>
                                                                                        <option value="24">24
                                                                                        </option>
                                                                                        <option value="25">25
                                                                                        </option>
                                                                                        <option value="26">26
                                                                                        </option>
                                                                                        <option value="27">27
                                                                                        </option>
                                                                                        <option value="28">28
                                                                                        </option>
                                                                                        <option value="29">29
                                                                                        </option>
                                                                                        <option value="30">30
                                                                                        </option>
                                                                                        <option value="31">31
                                                                                        </option>
                                                                                    </select>
                                                                                </div>
                                                                                <div className="form-group">
                                                                                    <label className="sr-only"
                                                                                           htmlFor="exampleInputPassword3">Enter
                                                                                        Year</label>
                                                                                    <select id="ddeathyear"
                                                                                            name="ddeathyear"
                                                                                            className="form-control input-sm"
                                                                                            style={{ width:80 }}>
                                                                                        <option value=""></option>
                                                                                    </select>
                                                                                </div>
                                                                                <p id="deathYearError" style={{display: 'none', color: 'red', marginTop: 10, marginLeft: -15 }}>Death date must be greater then Birth date</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </fieldset>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="tab-pane" id="contact">
                                                    <div className="item_pad">
                                                        <div className="form-horizontal" role="form">
                                                            <fieldset>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_email"
                                                                           className="col-lg-3 control-label input-sm">Email:</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txt_email"
                                                                               className="form-control input-sm"
                                                                               name="txt_email"
                                                                               placeholder="Enter Email" />
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_website"
                                                                           className="col-lg-3 control-label input-sm">Website:</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txt_website"
                                                                               className="form-control input-sm"
                                                                               name="txt_website"
                                                                               placeholder="Enter Website" />
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">

                                                                    <label htmlFor="txt_tel"
                                                                           className="col-lg-3 control-label input-sm">Home
                                                                        Tel:</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txt_tel"
                                                                               className="form-control input-sm"
                                                                               name="txt_tel"
                                                                               placeholder="Enter Home Tel" />
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_tel"
                                                                           className="col-lg-3 control-label input-sm">Mobile:</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txt_mobile"
                                                                               className="form-control input-sm"
                                                                               name="txt_mobile"
                                                                               placeholder="Enter Mobile" />
                                                                    </div>
                                                                </div>

                                                            </fieldset>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="tab-pane" id="biographical">
                                                    <div className="item_pad">
                                                        <div className="form-horizontal" role="form">
                                                            <fieldset>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_bplace"
                                                                           className="col-lg-3 control-label input-sm">Birth
                                                                        Place:</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txt_bplace"
                                                                               className="form-control input-sm"
                                                                               name="txt_bplace"
                                                                               placeholder="Enter Birth Place" />
                                                                    </div>
                                                                </div>
                                                                <div className="form-group" id="death_place">
                                                                    <label htmlFor="txt_dplace"
                                                                           className="col-lg-3 control-label input-sm">Death
                                                                        Place:</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txt_dplace"
                                                                               className="form-control input-sm"
                                                                               name="txt_dplace"
                                                                               placeholder="Enter Death Place" />
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_profession"
                                                                           className="col-lg-3 control-label input-sm">Profession:</label>
                                                                    <div className="col-lg-7">
                                                                            <textarea id="txt_profession"
                                                                                      name="txt_profession"
                                                                                      className="form-control input-sm"
                                                                                      rows="2"
                                                                                      placeholder="Enter Profession"></textarea>
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_company"
                                                                           className="col-lg-3 control-label input-sm">Company:</label>
                                                                    <div className="col-lg-7">
                                                                            <textarea id="txt_company"
                                                                                      name="txt_company"
                                                                                      className="form-control input-sm"
                                                                                      rows="2"
                                                                                      placeholder="Enter Company"></textarea>
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_interests"
                                                                           className="col-lg-3 control-label input-sm">Interests:</label>
                                                                    <div className="col-lg-7">
                                                                            <textarea id="txt_interests"
                                                                                      name="txt_interests"
                                                                                      className="form-control input-sm"
                                                                                      rows="2"
                                                                                      placeholder="Enter Interests"></textarea>
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">
                                                                    <label htmlFor="txt_bio"
                                                                           className="col-lg-3 control-label input-sm">Bio
                                                                        Notes:</label>
                                                                    <div className="col-lg-7">
                                                                            <textarea id="txt_bio" name="txt_bio"
                                                                                      className="form-control input-sm"
                                                                                      rows="2"
                                                                                      placeholder="Enter Bio Notes"></textarea>
                                                                    </div>
                                                                </div>
                                                            </fieldset>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="row">
                                                <div className="col-lg-7 col-md-offset-4" style={{ padding: '15px 0 15px 50px' }}>
                                                    <button id="btnmodok" className="btn btn-sm btn-app edit-info">Ok
                                                    </button>
                                                    &nbsp;
                                                    <button type="button" id="btnmoddelete" className="btn btn-danger btn-sm btn-app"
                                                            aria-hidden="true">Delete
                                                    </button>
                                                    &nbsp;
                                                    <button className="btn btn-sm btn-app cancel" data-dismiss="modal"
                                                            aria-hidden="true">Cancel
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="row" id="emailInvalidError" style={{ color: 'red' }}>
                                                <div className="col-lg-7 col-md-offset-4">
                                                    <p>Email is invalid.</p>
                                                </div>
                                            </div>
                                            <div className="row" id="gender-error-msg" style={{ color: 'red' }}>
                                                <div className="col-lg-7 col-md-offset-4">
                                                    <p>You can't have same gender as spouse.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div id="modaldmode">
                                        </div>
                                    </form>
                                </div>




                                <div className="pd_5" id="epartner" style={{ display: 'none' }}>
                                    <div className="item_c">
                                        <ul className="nav nav-pills nav-stacked">
                                            <li><a id="apartner" href="#">Add New Spouse</a></li>
                                            {/*<li><a id="aexpartner" href="#">Add New Ex Spouse</a></li>*/}
                                            <li><a className="acancel" href="#">Cancel</a></li>
                                        </ul>
                                    </div>
                                </div>
                                <div className="pd_5" id="esubling" style={{ display: 'none' }}>
                                    <div className="item_c">
                                        <ul className="nav nav-pills nav-stacked" id="cpartners">

                                        </ul>
                                    </div>
                                </div>
                                <div className="pd_5" id="inviteLink" >
                                    <form id="modalfrm" method="post">
                                        <div id="modalmsg"></div>


                                        <div className="tab-content">
                                            <div className="tab-pane active" id="personal">
                                                <div className="row item_pad">

                                                    <div className="col-lg-9">
                                                        <div className="form-horizontal" role="form">
                                                            <fieldset>
                                                                <div className="form-group">
                                                                    <label htmlFor="txtFrom"
                                                                           className="col-lg-3 control-label input-xs">From</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txtFrom"
                                                                               className="form-control input-sm"
                                                                               name="txtFrom"
                                                                               placeholder="" disabled={true} value={username} />
                                                                    </div>
                                                                </div>
                                                                <div className="form-group">
                                                                    <label htmlFor="txtTo"
                                                                           className="col-lg-3 control-label input-sm">To</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txtTo"
                                                                               className="form-control input-sm"
                                                                               name="txtTo"
                                                                               placeholder="" />
                                                                    </div>
                                                                </div>

                                                                <div className="form-group">
                                                                    <label htmlFor="txt_sname"
                                                                           className="col-lg-3 control-label input-sm">Email</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txtToEmail"
                                                                               className="form-control input-sm"
                                                                               name="txtToEmail"
                                                                               placeholder="Email"
                                                                        />
                                                                        <p id="txtToEmailError" style={{color: 'red', marginTop: 10 }}>Email is invalid</p>
                                                                    </div>
                                                                </div>

                                                                <div className="form-group">
                                                                    <label htmlFor="txtExtraMsg"
                                                                           className="col-lg-3 control-label input-sm">Extra Message   (Optional)</label>
                                                                    <div className="col-lg-7">
                                                                        <textarea id="txtExtraMsg"
                                                                                  className="form-control input-sm"
                                                                                  name="txtExtraMsg"
                                                                                  placeholder="Extra Message"
                                                                                  rows={4}
                                                                        />
                                                                    </div>


                                                                </div>

                                                                <div className="form-group">
                                                                    <label htmlFor="txtLink"
                                                                           className="col-lg-3 control-label input-sm">Link</label>
                                                                    <div className="col-lg-7">
                                                                        <input type="text" id="txtLink"
                                                                               className="form-control input-sm"
                                                                               name="txtLink"
                                                                               placeholder="Copy Link" disabled={true}/>
                                                                    </div>
                                                                </div>



                                                                <div className="row" >
                                                                    <div className="col-lg-7 col-md-offset-3">
                                                                        The email will include a link which allows  to view, modify and share this family.
                                                                    </div>
                                                                </div>
                                                                <div className="row" >
                                                                    <div className="col-lg-7 col-md-offset-3" style={{ padding: '15px' }}>
                                                                        <Button
                                                                            className="btn btn-sm btn-app btn-edit edit-info"
                                                                            disabled={isLoading}
                                                                            onClick={this.sendInvite.bind(this)}
                                                                            type="button">Invite {isLoading && <i className="fa fa-spinner fa-spin"></i>}</Button>
                                                                        &nbsp;
                                                                        <Button type="button" onClick={this.initInvite} className="btn btn-sm btn-app cancel">Cancel
                                                                        </Button>
                                                                    </div>
                                                                </div>
                                                            </fieldset>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="tab-pane" id="contact">
                                                <div className="item_pad">
                                                    <div className="form-horizontal" role="form">
                                                        <fieldset>
                                                            <div className="form-group">
                                                                <label htmlFor="txt_email"
                                                                       className="col-lg-3 control-label input-sm">Email:</label>
                                                                <div className="col-lg-7">
                                                                    <input type="text" id="txt_email"
                                                                           className="form-control input-sm"
                                                                           name="txt_email"
                                                                           placeholder="Enter Email" />
                                                                </div>
                                                            </div>
                                                            <div className="form-group">
                                                                <label htmlFor="txt_website"
                                                                       className="col-lg-3 control-label input-sm">Website:</label>
                                                                <div className="col-lg-7">
                                                                    <input type="text" id="txt_website"
                                                                           className="form-control input-sm"
                                                                           name="txt_website"
                                                                           placeholder="Enter Website" />
                                                                </div>
                                                            </div>
                                                            <div className="form-group">

                                                                <label htmlFor="txt_tel"
                                                                       className="col-lg-3 control-label input-sm">Home
                                                                    Tel:</label>
                                                                <div className="col-lg-7">
                                                                    <input type="number" id="txt_tel"
                                                                           className="form-control input-sm"
                                                                           name="txt_tel"
                                                                           placeholder="Enter Home Tel" />
                                                                </div>
                                                            </div>
                                                            <div className="form-group">
                                                                <label htmlFor="txt_tel"
                                                                       className="col-lg-3 control-label input-sm">Mobile:</label>
                                                                <div className="col-lg-7">
                                                                    <input type="number" id="txt_mobile"
                                                                           className="form-control input-sm"
                                                                           name="txt_mobile"
                                                                           placeholder="Enter Mobile" />
                                                                </div>
                                                            </div>

                                                        </fieldset>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>



                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="snackbar" id="save-tree">Tree saved successfully</div>
                <div className="snackbar" id="delete-tree"></div>
                <div className="snackbar" id="reject-tree">Person rejected successfully</div>
                <div className="snackbar" id="approve-tree">Person approved successfully</div>
                <div className="snackbar" id="single-approve">Got approved successfully</div>
                <div className="snackbar" id="single-reject">Got rejected successfully</div>
                <div id="save-tree-loader" className="overlay"><div className="loader-container"><div className="loader"></div><p>Please wait...</p></div></div>
                <div id="change-theme-loader" className="overlay"><div className="loader-container"><div className="loader"></div><p style={{marginLeft: -35}}>Applying theme, Please wait...</p></div></div>
            </div>
        );
    }
}

export default Main;
