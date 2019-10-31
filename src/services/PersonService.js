import axiosInstance from '../utils/AuthInterceptor'

const Api = {

    addPerson: function(payload) {
        return axiosInstance.post('/familyTree/person/add', payload);
    },
    approveOrRejectAllChanges: function(nodeId, status) {
        return axiosInstance.get('/userChangeRequest/changeRequest?nodeId='+ nodeId + '&status=' + status);
    },
    approveOrRejectSingleChange: function(nodeId, status, changeRequestId ) {
        return axiosInstance.get('/userChangeRequest/changeRequestOneByOne?nodeId='+ nodeId + '&status=' + status + '&changeRequestId='+ changeRequestId);
    },
};

export default Api;
