import axiosInstance from '../utils/AuthInterceptor'

const Api = {
    signIn: function(payload) {
        return axiosInstance.post('/login', payload);
    },
    signUp: function(payload) {
        return axiosInstance.post('/register', payload);
    },
    validateUserName: function(payload) {
        return axiosInstance.post('/validateUserName',payload );
    },
    userList: function() {
        return axiosInstance.get('/user/list');
    },
    validateEmail: function(payload) {
        return axiosInstance.post('/validateEmail',payload );
    },
    getUser: function(id) {
        return axiosInstance.get('/user/getUserDetail', { params: {id} } );
    },
    updateUser: function(user) {
        return axiosInstance.post('/user/updateUserProfile', user );
    },
    changePassword: function(payload) {
        return axiosInstance.post('/user/resetPassword', payload );
    },
    updateUserStatus: function (payload) {
        return axiosInstance.post('user/updateUserStatus',payload);
    },
    deleteUser: function (id) {
        return axiosInstance.post('user/deleteUser',{id});
    },
    resetPassword: function (email) {
        return axiosInstance.post('/forgetPassword', { email });
    },

    userActivityLogList: function(search) {
        return axiosInstance.post('/logs/getActivityLoglist',search);
    },
    reportBug: function(userId, htmlTemplate, browserInfo) {
        return axiosInstance.post('/feedback/emailFeedBack', {
            userId,
            htmlTemplate,
            browserInfo
        });
    },
    userActivityLogListPaging: function(search) {
        return axiosInstance.post('/logs/getActivityLoglistPaging',search);
    },
};

export default Api;
