import React, { Component } from 'react';
import { BrowserRouter as Router, Switch, Route, Redirect } from 'react-router-dom';
import Home from './components/home/home';
import Signup from './components/signup/Signup';
import Signin from './components/signin/Signin';
import ForgotPassword from './components/forgotPassword/ForgotPassword';
import Main from './components/main/Main';
import Profile from './components/profile/Profile';
import UserList from './components/user/UserList';
import ReportABug from './components/reportABug/ReportABug';
import UserActivityLogList from './components/useractivitylog/UserActivityLogList';
import NotFound from './components/notFound/NotFound';
import {TOKEN, USER, SEARCHNODE} from './utils/Constant';
import Cookies from 'universal-cookie';
import queryString from './lib/querystring';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

const cookies = new Cookies();

const PrivateRoute = ({ component: Component, isLogin, isAdmin, ...rest }) => (
    <Route {...rest} render={(props) => {
        let token = cookies.get(TOKEN);
        let user = cookies.get(USER);
        if(isLogin && token) {
            if(isAdmin) {
                if(isAdmin && user.admin) return <Component {...props} />;
                else return <Redirect to='/' />;
            }
            else return <Component {...props} />;
        }
        else if(!isLogin && !token) return <Component {...props} />;
        else if(!isLogin && token) return <Redirect to='/' />;
        return <Redirect to='/signin' />
    }} />
);

const authentication = (props) => {
    let search = props.location.search ? props.location.search : props.location.hash ? props.location.hash.substring(1, props.location.hash.length) : '';
    const values = queryString.parse(search);
    cookies.set(SEARCHNODE, values.nodeid || cookies.get(SEARCHNODE) || '');
    return cookies.get(TOKEN) ? <Main history={props.history} /> : <Home history={props.history}/>
};

class App extends Component {

    render() {
        return (
            <Router>
                <Switch>
                    <PrivateRoute exact path="/signin" isLogin={false} component={Signin} />
                    <PrivateRoute exact path="/signup" isLogin={false} component={Signup} />
                    <PrivateRoute exact path="/forgot" isLogin={false} component={ForgotPassword} />
                    <PrivateRoute exact path="/myAccount" isLogin={true} component={Profile} />
                    <PrivateRoute exact path="/userList" isLogin={true} isAdmin={true} component={UserList} />
                    <PrivateRoute exact path="/reportABug" isLogin={true} component={ReportABug} />
                    <PrivateRoute exact path="/UserActivityLogList" isLogin={true} isAdmin={true} component={UserActivityLogList} />
                    <Route exact path="/" render={authentication} />
                    <Route component={NotFound}/>
                </Switch>
            </Router>
        );
    }
}

export default App;
