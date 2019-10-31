import React, { Component } from 'react';
import { OverlayTrigger, Tooltip, Modal } from 'react-bootstrap';
import './Footer.css';
import zoomIn from '../../images/Zoom-In-icon.png';
import zoomOut from '../../images/Zoom-Out-icon.png';
import AdminUserGuide from '../helpGuide/adminGuide/AdminUserGuide';
import BasicUserGuide from '../helpGuide/basicUserGuide/BasicUserGuide';
import {changeFilter, changeTheme, clear, moveNext, search, zoom, showChangeInfo, loadTree} from "../tree/Tree";
import {SEARCHNODE, TOKEN, USER} from "../../utils/Constant";

class Footer extends Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            isHelpModalShow: false
        };

        this.showHelp = this.showHelp.bind(this);
        this.hideHelp = this.hideHelp.bind(this);
    }

    getTooltip(msg) {
        return (
            <Tooltip className="tooltip" id="tooltip">{msg}</Tooltip>
        );
    }

    showHelp() {
        if(this.props.isTree) this.props.showHelp();
        else this.setState({ isHelpModalShow: true });
    }

    hideHelp() {
        this.setState({ isHelpModalShow: false });
    }

    render() {
        let { isTree, isAdmin } = this.props;

        function createMarkup() {
            if(isAdmin) {
                return {__html: AdminUserGuide};
            }
            return {__html: BasicUserGuide};
        }

        return (
            <footer id="footer">
                <div className="row">
                    <div className="col-xs-1">
                        <p onClick={this.showHelp} className="help">Help</p>
                    </div>
                    <div className="col-xs-3">
                        {
                            isTree &&
                            <div className="search-field" style={{ marginRight: 20 }}>
                                <label style={{marginRight: 5}}><b>Search</b></label>
                                <input className="form-control" type="text" id="search-box" placeholder="Search in family tree"
                                       style={{ padding: '7px 10px', width: `calc(100% - 105px)`, display: 'inline-block', fontSize: 18 }}/>
                                <div id="search-count" style={{display: 'none'}}>
                                    <span id="result-found"></span>
                                    <button onClick={() => moveNext(true)}><i className="fa fa-angle-down"></i></button>
                                    <button onClick={() => moveNext()}><i className="fa fa-angle-up"></i></button>
                                    <button onClick={() => clear()}><i className="fa fa-times"></i></button>
                                </div>
                                <button className="btn btn-info pull-right" onClick={() => search()}>Search</button>
                            </div>
                        }
                    </div>
                    <div className="col-xs-5">
                        {
                            isTree &&
                            <div>
                                <label style={{marginRight: 5}}><b>Show</b></label>
                                <select className="form-control" style={{ display: 'inline-block', width: '35%',  marginRight: 20 }} onChange={changeFilter} id="footer-select">
                                    <option value="full name">Full name</option>
                                    <option value="fname">First name</option>
                                </select>
                                <label style={{marginRight: 5}}><b>Theme</b></label>
                                <select className="form-control" style={{ display: 'inline-block', width: '20%',  marginRight: 20 }} onChange={changeTheme} id="theme-select">
                                    <option value="classic">Classic</option>
                                    <option value="modern">Modern</option>
                                    <option value="trendy">Trendy</option>
                                </select>
                                <OverlayTrigger placement="top" overlay={this.getTooltip('Zoom Out')}>
                                    <button className="btn btn-info" style={{padding: '5px'}} onClick={() => zoom()}>
                                        <img src={zoomOut} alt=""/>
                                    </button>
                                </OverlayTrigger>

                                <span style={{marginRight: 2}}></span>
                                <OverlayTrigger placement="top" overlay={this.getTooltip('Zoom in')}>
                                    <button className="btn btn-info" style={{padding: '5px'}} onClick={() => zoom(true)}>
                                        <img src={zoomIn} alt=""/>
                                    </button>
                                </OverlayTrigger>
                            </div>
                            }
                    </div>
                    {
                        isAdmin ?
                            <div id="change-info-container" className="col-xs-3 rights" style={{padding: 0}}>
                                <div>
                                    <p id="change-info-found"></p>
                                    <button className="btn btn-info" onClick={() => showChangeInfo()}>Review</button>
                                </div>
                            </div> :
                            <div className="col-xs-3 rights" style={{padding: 0}}>
                                <p style={{ margin: '10px 0'}}>© Mohammady and Dadabhoy Family 2019 - All rights reserved</p>
                            </div>
                    }
                </div>
                <Modal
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
            </footer>
        );
    }
}

export default Footer;
