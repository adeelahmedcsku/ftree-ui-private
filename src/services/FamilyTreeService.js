import axiosInstance from '../utils/AuthInterceptor'

const Api = {

    saveFamilyTree: function(payload) {
        return axiosInstance.post('/familyTree/save', payload);
    },
    getFamilyTree: function() {
        return axiosInstance.get('/familyTree/1');
    },
    getFamilyTreeDetail: function() {
        return axiosInstance.get('/familyTree/1/familyDetail');
    },
    getFamilyTreePersons: function() {
        return axiosInstance.get('/familyTree/1/persons');
    },
    getFamilyTreeRelations: function() {
        return axiosInstance.get('/familyTree/1/relations');
    },
    getNewFamilyTreePersons: function() {
        return axiosInstance.get('/familyTree/1/persons');
    },
    getNewFamilyTreeRelations: function() {
        return axiosInstance.get('/familyTree/1/relations');
    },
    getNewFamilyTreeContacts: function(personId) {
        return axiosInstance.get(`/familyTree/${personId}/contacts`);
    },
    getNewFamilyTreeAddress: function(personId) {
        return axiosInstance.get(`/familyTree/${personId}/address`);
    },
    getNewFamilyTreeBiographical: function(personId) {
        return axiosInstance.get(`/familyTree/${personId}/biographical`);
    },
    getFamilyTreeChanges: function() {
        return axiosInstance.get('/familyTree/1/changes');
    },
    getUserPreference: function(id) {
        return axiosInstance.get('/familyTree/userPreference', { params: {id} });
    },
    inviteLink:function(payload){
        return axiosInstance.post('/familyTree/inviteLink',payload);
    }
};

export default Api;