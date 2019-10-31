import React, { Component } from 'react';
import { Navbar, Nav, NavItem, Button, Modal } from 'react-bootstrap';
import './Header.css';
import Cookies from 'universal-cookie';
import {TOKEN, USER} from "../../utils/Constant";
import { saveTree, discardTree, personChanged } from "../tree/Tree";
const cookies = new Cookies();

class Header extends Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            isTreeChangeModal: false,
            isSaveTree: false,
            event: ''
        };

        this.saveAndContinue = this.saveAndContinue.bind(this);
        this.discard = this.discard.bind(this);
        this.onSaveTree = this.onSaveTree.bind(this);
        this.save = this.save.bind(this);
        this.handleHide = this.handleHide.bind(this);
    }

    saveAndContinue() {
        this.setState({ isTreeChangeModal: false });
        if(this.state.event === 'logout') {
            saveTree()
                .then(() => {
                    this.logout();
                });
        }
        else {
            saveTree();
            this.props.history.push(this.state.event);
        }
    }

    onSaveTree(user) {
        if(user.admin) saveTree();
        else this.setState({ isSaveTree: true });
    }

    save() {
        this.setState({ isSaveTree: false });
        saveTree()
    }

    discard() {
        discardTree();
        this.setState({ isTreeChangeModal: false });
        if(this.state.event === 'logout') this.logout();
        else this.props.history.push(this.state.event);
    }

    handleHide() {
        this.setState({ isSaveTree: false, isTreeChangeModal: false });
    }

    logout() {
        cookies.remove(TOKEN);
        cookies.remove(USER);
        this.props.history.push('/signin');
    }

    shouldSaveTree(route) {
        if(personChanged.length) {
            this.setState({ isTreeChangeModal: true, event: route });
        }
        else if(route === 'logout') this.logout();
        else if(route === '/reportABug') {
            window.open(route, '_blank')
        }
        else this.props.history.push(route);
    }

    getRouteLink(user) {
        let { isLogin, isTree, isReportBugRoute } = this.props;

        if(isLogin) {
            return (
                <Nav pullRight>
                    {
                        isTree ?
                            <NavItem eventKey={2} href="">
                                <Button className="btn" onClick={() => this.onSaveTree(user)}>Save</Button>
                            </NavItem> :
                            <NavItem eventKey={2} href="">
                                <Button className="btn" onClick={() => {this.shouldSaveTree('/')}}>Family tree</Button>
                            </NavItem>
                    }
                    {
                        user.admin &&
                        <React.Fragment>
                            <NavItem eventKey={3} href="">
                                <Button className="btn" onClick={() => {this.shouldSaveTree('/userList')}}>Users</Button>
                            </NavItem>
                            <NavItem eventKey={3} href="">
                                <Button className="btn" onClick={() => {this.shouldSaveTree('/UserActivityLogList')}}>User Activity List</Button>
                            </NavItem>
                        </React.Fragment>
                    }
                    <NavItem eventKey={4} href="">
                        <Button className="btn" onClick={() => {this.shouldSaveTree('/reportABug')}}>Report a bug</Button>
                    </NavItem>
                    <NavItem eventKey={3} href="">
                        <Button className="btn" onClick={() => {this.shouldSaveTree('/myAccount')}}>My Account</Button>
                    </NavItem>
                    <NavItem eventKey={5} href="">
                        <Button className="btn" onClick={() => this.shouldSaveTree('logout')}>Logout</Button>
                    </NavItem>
                </Nav>
            )
        }

        return (
            <Nav pullRight>
                <NavItem eventKey={1} href="#">
                    <Button className="btn" onClick={() => {this.props.history.push('/signin')}}>Sign In</Button>
                </NavItem>
                <NavItem eventKey={2} href="#">
                    <Button className="btn" onClick={() => {this.props.history.push('/signup')}}>Sign Up</Button>
                </NavItem>
            </Nav>
        )
    }

    render() {
        let { isLogin, isTree, isReportBugRoute } = this.props;
        let user = cookies.get(USER) || {};

        return (
            <Navbar id="app-header">
                <Navbar.Header>
                    <a href="/"><span className="logo">Mohammady and Dadabhoy Family</span></a>
                    <span className="founded">Founded by Imtiaz Mohammady</span>
                </Navbar.Header>
                {
                    isReportBugRoute || this.getRouteLink(user)
                }
                {!isReportBugRoute && isLogin && <span className="user-name pull-right">Welcome <b>{user.firstName || user.lastName}</b></span>}
                <Modal
                    show={this.state.isTreeChangeModal}
                    onHide={this.handleHide}
                    container={this}
                    aria-labelledby="contained-modal-title"
                >
                    <Modal.Header closeButton>
                        <Modal.Title id="contained-modal-title">
                            Confirmation
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        Do you want to save your changes in family tree? <br/>
                        (If you discard your changes will be lost)
                    </Modal.Body>
                    <Modal.Footer>
                        <Button bsStyle="success" onClick={this.saveAndContinue}>Save and Continue</Button>
                        <Button bsStyle="danger" onClick={this.discard}>Discard changes</Button>
                        <Button bsStyle="default" onClick={() => this.setState({isTreeChangeModal: false})}>Cancel</Button>
                    </Modal.Footer>
                </Modal>
                <Modal
                    show={this.state.isSaveTree}
                    onHide={this.handleHide}
                    container={this}
                    aria-labelledby="contained-modal-title"
                >
                    <Modal.Header closeButton>
                        <Modal.Title id="contained-modal-title">
                            Confirmation
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        Are you sure you want to save your changes? <br/><br/>
                        Note:-  Please remember that after saving you would not be able to change the nodes which you edited as they would be submitted for approval to admin. So make sure you have finalized your changes.
                    </Modal.Body>
                    <Modal.Footer>
                        <Button bsStyle="success" onClick={this.save}>Save</Button>
                        <Button bsStyle="danger" onClick={() => this.setState({isSaveTree: false})}>Cancel</Button>
                    </Modal.Footer>
                </Modal>
            </Navbar>
        );
    }
}

export default Header;
