import React, {Component} from 'react';
import { FormGroup, ControlLabel, FormControl, Button,ButtonGroup,Glyphicon,OverlayTrigger ,Tooltip} from 'react-bootstrap';
import {BootstrapTable, TableHeaderColumn} from 'react-bootstrap-table';
import './../../../node_modules/react-bootstrap-table/css/react-bootstrap-table.css'
import _ from 'lodash';
import axios from 'axios'
import UserService from "../../services/UserService";
import {TOKEN} from "../../utils/Constant";
import Cookies from 'universal-cookie';
import Header from '../header/Header';
import Footer from '../footer/Footer';
import '../user/UserList.css'
import Toast from "../../utils/toast";

const cookies = new Cookies();
var $ = window.jQuery;
// Simulates the call to the server to get the data
class UserList extends Component {
    constructor(props) {
        super(props);

        this.state = {
            items: [],
            dataTable: [],
            totalSize: 0,
            page: 1,
            sizePerPage: 10,
        };
        this.fetchData = this.fetchData.bind(this);
        this.handlePageChange = this.handlePageChange.bind(this);
        this.handleSizePerPageChange = this.handleSizePerPageChange.bind(this);


    }

    componentDidMount() {
        this.fetchData();

    }

    fakeDataFetcher(page, size){
        return new Promise((resolve, reject) => {
            resolve({items: _.slice(this.state.dataTable, (page-1)*size, ((page-1)*size) + size), total: this.state.dataTable.length});
        });
    };

    activeFormatter(cell, row, cellIndex, rowIndex) {
        return (
            <ButtonGroup>
                <Button bsSize="small" bsStyle={row.registrationStatus==='PENDING_APPROVAL' ? 'primary' : row.enabled ?'danger':'success'} onClick={this.selectUser.bind(this, rowIndex)}>
                    {row.registrationStatus==='PENDING_APPROVAL' ? 'Approve User' : row.enabled? 'Disable User':'Enable User'}
                </Button>
                <Button bsSize="small" bsStyle="danger" className="marginleft" onClick={this.deleteUser.bind(this, rowIndex)}> Delete </Button>
            </ButtonGroup>
        );
    }

    selectUser(index) {

        let items = this.state.items.slice();
        let obj = items[index];

        UserService.updateUserStatus(obj)
            .then((response) => {
                items[index].enabled = !items[index].enabled;

                this.setState({
                    items
                });
                this.fetchData();
                this.toast.showToast("success", 'User Status Updated Successfully.');
            })
            .catch((error) => {
                console.log(error);
                this.setState({
                    isLoading: false,
                    error: error.response.data.message
                });
                this.toast.showToast("error", error.response.data.message);
            });

        this.setState({
            items
        })
    }

    deleteUser(index){

        let items = this.state.items.slice();
        let obj = items[index];
        UserService.deleteUser(obj.id)
            .then((response) => {
                items[index].enabled = !items[index].enabled;
             this.setState({
                    items
                });
                this.fetchData();
                this.toast.showToast("success", 'User Deleted Successfully.');
            })
            .catch((error) => {

                this.setState({
                    isLoading: false,
                    error: error.response.data
                });
                this.toast.showToast("error", error.response.data);
            });

        this.setState({
            items
        })
    }

    fetchData(page = this.state.page, sizePerPage = this.state.sizePerPage) {

        UserService.userList().then((response) => {
                // handle success
                this.setState({dataTable: response.data, totalSize: response.data.length, page, sizePerPage});
                this.fakeDataFetcher(page, sizePerPage)
                    .then(data => {
                        const temp = data.items.map(obj => {
                            obj.name = `${obj.firstName} ${obj.lastName}`;
                            obj.Address=`${obj.address_line1 || ''} ${obj.address_line2 || ''} ${obj.city || ''} ${obj.country || ''} ${obj.zipCode || ''}`
                            return obj;
                        });
                        this.setState({items: temp, totalSize: data.total, page, sizePerPage});
                    });

            })
            .catch(function (error) {
                // handle error
                console.log(error);
            })
            .then(function () {
                // always executed
            });
    }

    handlePageChange(page, sizePerPage) {
        this.fetchData(page, sizePerPage);
        setTimeout(function(){
            document.querySelector('.search-box.form-control').click();

        },100);

        $(".search-box.form-control").on('click',function(){
           $(".active.page-item").find('.page-link').focus();

        });

    }

    handleSizePerPageChange(sizePerPage) {
        // When changing the size per page always navigating to the first page
        this.fetchData(1, sizePerPage);
    }

    render() {
        const options = {
            onPageChange: this.handlePageChange,
            onSizePerPageList: this.handleSizePerPageChange,
            page: this.state.page,
            sizePerPage: this.state.sizePerPage,
        };

        return (
                <div id="userList">

                        <FormControl
                            type="text"
                            value="test"
                            style={{display:'none'}}
                            placeholder="Search"
                            className="search-box"

                        />


                <div className="page-bg">
                    <Header isLogin={true} history={this.props.history}/>
                    <Toast ref={instance => { this.toast = instance; }} />

                    <BootstrapTable
                        data={this.state.items}
                        options={options}

                        fetchInfo={{dataTotalSize: this.state.totalSize}}
                        remote
                        pagination

                        hover
                        condensed
                    >
                        <TableHeaderColumn dataField="id" isKey dataAlign="center" hidden={true}>Id</TableHeaderColumn>
                        <TableHeaderColumn dataField="name" dataAlign="center" width='10%'>Name</TableHeaderColumn>
                        <TableHeaderColumn dataField="userName" dataAlign="center">Username</TableHeaderColumn>
                        <TableHeaderColumn dataField="email" dataAlign="center">E-mail</TableHeaderColumn>
                        <TableHeaderColumn dataField="phoneNumber" dataAlign="center">Phone Number</TableHeaderColumn>
                        <TableHeaderColumn dataField="Address" dataAlign="center">Address</TableHeaderColumn>
                        <TableHeaderColumn dataField="statusTitle" dataAlign="center">Status</TableHeaderColumn>
                        <TableHeaderColumn dataField='enabled' dataFormat={ this.activeFormatter.bind(this) }>Actions</TableHeaderColumn>

                    </BootstrapTable>
                </div>
                <Footer />
            </div>
        );
    }
}

export default UserList;