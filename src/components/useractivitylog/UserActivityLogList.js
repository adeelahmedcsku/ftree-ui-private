import React, {Component} from 'react';
import { FormGroup, ControlLabel, FormControl, Button,ButtonGroup,Glyphicon,OverlayTrigger ,Tooltip,Label,InputGroup} from 'react-bootstrap';
import {BootstrapTable, TableHeaderColumn,SearchField} from 'react-bootstrap-table';
import './../../../node_modules/react-bootstrap-table/css/react-bootstrap-table.css'
import _ from 'lodash';
import userActivityLogService from "../../services/UserService";
import Cookies from 'universal-cookie';
import Header from '../header/Header';
import Footer from '../footer/Footer';
import './UserActivityLogList.css'
import Toast from "../../utils/toast";
import DatePicker from 'react-date-picker';
import '../../../node_modules/react-date-picker/dist/DatePicker.css'
/*import DatePicker from 'react-date-picker/dist/entry.nostyle';*/
var $ = window.jQuery;
const cookies = new Cookies();
var dt = new Date();
dt.setDate( dt.getDate() - 7 );

// Simulates the call to the server to get the data
class UserActivityLogList extends Component {
    constructor(props) {
        super(props);

        this.state = {
            items: [],
            dataTable: [],
            totalSize: 0,
            page: 1,
            sizePerPage: 10,
            search:'',
            FromDateSelect: dt,
            FromDate:new Date(),
            ToDateSelect:new Date(),
            ToDate:new Date(),
            date:new Date(),

        };
    //this.handleSearchChange=this.handleSearchChange.bind(this);
        this.onChangeFromDate = this.onChangeFromDate.bind(this);
        this.onChangeToDate = this.onChangeToDate.bind(this);
        this.fetchData = this.fetchData.bind(this);
        this.handlePageChange = this.handlePageChange.bind(this);
        this.handleSizePerPageChange = this.handleSizePerPageChange.bind(this);
    }

    onChangeFromDate(date)
    {
        //console.log("onChangeFromDate: ", date);
        this.setState({FromDate:date, FromDateSelect: date }, () => {
            this.fetchData(1);
        });
       // console.log("select change "+ this.state.FromDateSelect);
    };
    onChangeToDate(date)
    {
        //console.log("onChangeToDate: ", date);
        this.setState({ToDate:date, ToDateSelect: date }, () => {
            this.fetchData(1);
        });
    };


    componentDidMount() {
      this.fetchData();
      $(".search-box form-control").focus();
    }
    fakeDataFetcher(page, size){
        let total = 0;

        if(this.state.dataTable.length && this.state.dataTable[0] && this.state.dataTable[0].totalSize && size) {
            total = this.state.dataTable[0].totalSize;
        }
        return new Promise((resolve, reject) => {
            page=1;
            resolve({items: _.slice(this.state.dataTable, (page-1)*size, ((page-1)*size) + size), total:total});
        });
    };

    fetchData(page = this.state.page, sizePerPage = this.state.sizePerPage,fromDate=this.state.FromDate,toDate=this.state.ToDate) {
        $('#activity-list-loader').show();
        $("#UserActivityLogList").css("opacity",0.5);

        if(this.state.FromDateSelect) {
            var d=new Date(this.state.FromDateSelect.toUTCString());
            var day=d.getDate();
            var month=d.getMonth()+1;
            var year=d.getFullYear();
            var fromdate=year+"-"+month+"-"+day;
        }

        if(this.state.ToDateSelect) {
            var d1=new Date(this.state.ToDateSelect.toUTCString());
            var day=d1.getDate();
            var month=d1.getMonth() + 1;
            var year=d1.getFullYear();
            var todate=year+"-"+month+"-"+day;
        }

       var payload={fromDate:fromdate, toDate:todate, search:(this.state.search.length < 3 ? "" : this.state.search),page:page,sizePerPage:sizePerPage};
       console.log(payload);
        userActivityLogService.userActivityLogListPaging(payload).then((response) => {
            // handle success
            console.log(response.data);

            console.log("page", page);
            console.log("sizePerPage", sizePerPage);
            //console.log("total size",(response.data[0].totalSize * sizePerPage));
            let totalRecords=0;
            if(response.data && response.data.length && response.data.length>0)
            {   console.log("total records from database ==>",response.data[0].totalSize);
                totalRecords=response.data[0].totalSize;
            }
            this.setState({dataTable: response.data, totalSize: totalRecords, page, sizePerPage});
            this.fakeDataFetcher(page, sizePerPage)
                .then(data => {
                    console.log(data.items);
                   /* const temp = data.items.map(obj => {
                        // obj.name = `${obj.user.firstName} ${obj.user.lastName}`;
                        // obj.familyTreeName=obj.familyTree.name;
                        return obj;
                    });*/
                   let items = data.items.map(item => {
                       item.propertyName = item.propertyName.toLowerCase().replace(/_/g, " ");
                       return item
                   });
                   console.log(data.total);

                    this.setState({items, totalSize: data.total, page, sizePerPage});

                });
            }).catch(function (error) {
                    // handle error
                    console.log(error);
                })
                .then(function () {
                    // always executed
                    $('#activity-list-loader').hide();
                    $("#UserActivityLogList").css("opacity",1);
                });
       }

    handlePageChange(page, sizePerPage) {
        this.fetchData(page, sizePerPage);
        setTimeout(function(){
            document.querySelector('.search-box.form-control').click();
         },100);

        $(".search-box.form-control").on('click',function(){
            $(".search-box.form-control" ).focus();
        });
    }


    handleSizePerPageChange(sizePerPage) {
        // When changing the size per page always navigating to the first page
        this.fetchData(1, sizePerPage);
    }

    handleSearchChange(e){
        let value = e.target.value;
        this.setState({ search: value, page:1 },()=>{
            if(value.length >= 3 || value.length===0){



         /*       console.log(this.state.dataTable);
                let search = this.state.search ? this.state.search.toLowerCase() : '';
                let allItems = this.state.dataTable.filter(item => {
                    if(item.description.toLowerCase().search(search) >= 0) return item;
                    if(item.newValue.toLowerCase().search(search) >= 0) return item;
                    if(item.oldValue.toLowerCase().search(search) >= 0) return item;
                    if(item.propertyName.toLowerCase().search(search) >= 0) return item;
                    if(item.userName.toLowerCase().search(search) >= 0) return item;
                });
                console.log(allItems.length);
                console.log()
                        this.setState({items: allItems, totalSize: allItems.length, page: this.state.page, sizePerPage:this.state.sizePerPage});*/


                this.fetchData(1);
            }
          /*  else if(value.length<3) {
                this.fakeDataFetcher(this.state.page, this.state.sizePerPage)
                    .then(data => {
                        console.log(data.items);

                        this.setState({items: data.items, totalSize: data.total, page: this.state.page, sizePerPage:this.state.sizePerPage});

                    });
            }*/

        });
    }



    onChange = date => this.setState({ FromDate:date })

    render() {
        const options = {
            onPageChange: this.handlePageChange,
            onSizePerPageList: this.handleSizePerPageChange,
            page: this.state.page,
            sizePerPage: this.state.sizePerPage,


         };

        return (
          <div id="dvUserActivityLogList">
              <div className="page-bg">
                  <Header isLogin={true} history={this.props.history}/>
                  <Toast ref={instance => { this.toast = instance; }} />
                  <div>
                      <div className="datefilter">
                          <FormGroup className="customFilter">
                              <ControlLabel>From Date</ControlLabel>
                              <DatePicker
                                  onChange={this.onChangeFromDate.bind(this)}
                                  value={this.state.FromDateSelect}

                              />

                              <ControlLabel className="second-label" >To Date</ControlLabel>

                              <DatePicker
                                  onChange={this.onChangeToDate.bind(this)}
                                  value={this.state.ToDateSelect}

                              />


                          </FormGroup>

                          <FormGroup className="customFilter second-div">


                              <ControlLabel className="second-label" >Search</ControlLabel>
                              <FormControl
                                  type="text"
                                  value={this.state.search}
                                  placeholder="Search"
                                  className="search-box"
                                  onChange={this.handleSearchChange.bind(this)}
                              />
                              <FormControl.Feedback />

                          </FormGroup>
                      </div>
                      <div id="UserActivityLogList">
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
                              <TableHeaderColumn dataField="propertyName" dataAlign="center">Property</TableHeaderColumn>
                              <TableHeaderColumn dataField="description" dataAlign="center">Description</TableHeaderColumn>
                              <TableHeaderColumn dataField="newValue" dataAlign="center">New Value</TableHeaderColumn>
                              <TableHeaderColumn dataField="oldValue" dataAlign="center">Old Value</TableHeaderColumn>
                              <TableHeaderColumn dataField="userName" dataAlign="center" width='10%'>Full Name</TableHeaderColumn>
                              <TableHeaderColumn dataField="logDate" dataAlign="center">Log Date</TableHeaderColumn>
                              <TableHeaderColumn dataField="action" dataAlign="center">Action</TableHeaderColumn>


                          </BootstrapTable>
                      </div>
                      <div id="activity-list-loader" className="loader-container"><div className="loader"></div><p>Please wait...</p></div>
                  </div>
              </div>
              <Footer />
          </div>
        );
    }
}

export default UserActivityLogList;
