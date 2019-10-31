import React, { Component } from 'react';
import { Button } from 'react-bootstrap';
import ReactQuill from 'react-quill'; // ES6
import 'react-quill/dist/quill.snow.css'; // ES6
import "./ReportABug.css";
import Header from '../header/Header';
import Footer from '../footer/Footer';
import Toast from "../../utils/toast";
import UserService from "../../services/UserService";
import Cookies from "universal-cookie";
import {USER} from "../../utils/Constant";
const cookies = new Cookies();
const { detect } = require('detect-browser');
const browser = detect();

class ReportABug extends Component {
    constructor(props, context) {
        super(props, context);

        this.state = {
            loading: false,
            editorState: '',
            formats: [
                'image',
                'header', 'font',
                'bold', 'italic', 'underline', 'strike', 'blockquote',
                'list', 'bullet', 'indent'
            ],
            modules: {
                toolbar: [
                    ['image'],
                    [{ 'header': [1, 2, 3, 4, false] }, { 'font': [] }],
                    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                    [{'list': 'ordered'}, {'list': 'bullet'}, {'indent': '-1'}, {'indent': '+1'}]
                ]
            }
        };

        this.handleChange = this.handleChange.bind(this);
    }

    handleChange(editorState) {
        this.setState({ editorState })
    }

    submit() {
        const { editorState } = this.state;
        let user = cookies.get(USER);

        this.setState({
            loading: true
        });

        UserService.reportBug(user.id, editorState, browser)
            .then((res) => {
                this.setState({ editorState: '', loading: false });
                this.toast.showToast("success", "Your bug has been reported successfully");
            })
            .catch((error) => {
                this.setState({ loading: false });
                this.toast.showToast("error", error.response ? error.response.data : "Server error");
            })
    }

    render() {
        const { loading, modules, formats, editorState } = this.state;

        return (
            <div id="report-bug">
                <div className="page-bg">
                    <Header isReportBugRoute={true} isLogin={true} history={this.props.history}/>
                    <Toast ref={instance => { this.toast = instance; }} />
                    <div className="report-bug-container">
                        <div className="row">
                            <div className="col-12">
                                <h2 className="report-bug-heading">Report an issue</h2>
                                <h3 className="report-bug-heading">Please enter the screenshot of the issue/bug along with description.</h3>
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-12">
                                <ReactQuill
                                    theme={'snow'}
                                    onChange={this.handleChange}
                                    value={editorState}
                                    modules={modules}
                                    formats={formats}
                                    bounds={'.app'}
                                    placeholder="Please report issue/bug here. You can upload a screenshot by using the image icon available on the toolbar of this textbox."
                                />
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-12">
                                <Button
                                    className="report-bug-btn pull-left"
                                    disabled={loading}
                                    onClick={this.submit.bind(this)}
                                    type="button">Submit Issue {loading && <i className="fa fa-spinner fa-spin"></i>}</Button>
                                <Button
                                    className="profile-btn back-btn pull-left"
                                    onClick={() => window.close()}
                                    type="button">Cancel</Button>
                            </div>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }
}
export default ReportABug;
