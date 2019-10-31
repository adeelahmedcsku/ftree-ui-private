// Tree Reference IDs
// me (1), partner (2), ex-partner (3), subling (4), parent (5), child p(6), child ex p (7), male (m), female (f), index (i)
import './Tree.css';
import './scripts/plugins/plumb/lib/jquery-ui-1.9.2-min.js';
import './scripts/plugins/plumb/lib/jquery.ui.touch-punch.min.js';
import './scripts/plugins/plumb/lib/jsplumb-geom-0.1.js';
import './scripts/plugins/plumb/src/util.js';
import './scripts/plugins/plumb/src/dom-adapter.js';
import './scripts/plugins/plumb/src/jsPlumb.js';
import './scripts/plugins/plumb/src/endpoint.js';
import './scripts/plugins/plumb/src/connection.js';
import './scripts/plugins/plumb/src/anchors.js';
import './scripts/plugins/plumb/src/defaults.js';
import './scripts/plugins/plumb/src/connectors-flowchart.js';
import './scripts/plugins/plumb/src/connector-editors.js';
import './scripts/plugins/plumb/src/renderers-svg.js';
import './scripts/plugins/plumb/src/renderers-canvas.js';
import './scripts/plugins/plumb/src/renderers-vml.js';
import './scripts/plugins/plumb/src/jquery.jsPlumb.js';
import './scripts/lib/jquery.overscroll.min.js';

import Holder from '../../images/avatar.png';
import MaleTrendy from '../../images/maleTrendy.png';
import FemaleTrendy from '../../images/femaleTrendy.png';
import MaleModern from '../../images/malemod.png';
import FemaleModern from '../../images/femalemod.png';
import FamilyTreeService from '../../services/FamilyTreeService';
import PersonService from '../../services/PersonService';
import { formatDate } from '../../utils/util';

var $ = window.jQuery;
var dn = './index.html';
var offsetdiff = 20; // horizontal space between two nodes
var defaultUName = 'admin';
var isAdmin = false;
var defaultUserID = 1;
var bookmarkNodeId = '';
var defaultFName = 'Shane';
var familyID = '0'; // id of tree to load
var readOnly = false; // enable or disable readonly
var addMultipleSpouseChild = false;
// default image url
var defaultThumbUrl = `${Holder}`;

var iDs = [];
var nConnects = [];
var connectInstances = [];
var personChanged = [];
var changeInfo = [];
var isDragging = false;
// tree information
var maxGen = 4; // unlimited
var genCounter = 0; // stor current stats of generations
var conWidth = 85;
var conHeight = 100;
var pWidth = 70; //90
var pHeight = 72;
var zout = 0.03;
var currZoom = 0.639;
var theme = "classic"; //classic, modern, trendy
var connectsConfig = {
    strokeColor: '#005b0f',
    hoverPaintStyle: '#ff0000',
    strokeLineWidth: 1,
    hoverstrokeLineWidth: 2,
    connectStyle: 'Flowchart' //Bezier, StateMachine, Flowchart
};
var flowchartSettings = {
    stub: [30, 30],
    gap: 0,
    cornerRadius: 0,
    alwaysRespectStubs: true
};

var isOpera = !!window.opera || navigator.userAgent.indexOf(' OPR/') >= 0;
var isFirefox = typeof InstallTrigger !== 'undefined';   // Firefox 1.0+
var isSafari = Object.prototype.toString.call(window.HTMLElement).indexOf('Constructor') > 0;
var isChrome = !!window.chrome && !isOpera;              // Chrome 1+
var isIE = /*@cc_on!@*/false || !!document.documentMode; // At least IE6



var familyTreeObj = {
    id: 0,
    name: '',
    desc: '',
    userId: 1,
    persons: [],
    relations: [],
    changes: [],
    preference: []
};

let months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function setMonthValue() {
    let node = '';
    for(let i = 0; i < months.length; i++) {
        node += `<option value="${months[i]}"> ${months[i].charAt(0).toUpperCase() + months[i].slice(1)} </option>`
    }
    $('#dbirthmon').append(node);
    $('#ddeathmon').append(node);
}

function setYearValue() {
    let node = '';
    let d = new Date();
    for(let i = d.getFullYear(); i >= 1601; i--) {
        node += `<option value="${i}"> ${i} </option>`
    }
    $('#dbirthyr').append(node);
    $('#ddeathyear').append(node);
}

function validateEmail(email) {
    if(email && email.length) {
        var re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    }
    return true;
}

function loadTree(user, nodeid) {
    defaultUName = user.userName;
    defaultUserID = user.id;
    isAdmin = user.admin;
    bookmarkNodeId = nodeid;

    iDs = [];
    nConnects = [];
    connectInstances = [];
    theme = "classic";
    connectsConfig.strokeColor = '#005b0f';
    connectsConfig.hoverPaintStyle = '#ff0000';
    setYearValue();
    setMonthValue();
    loadInit();
    //*******************************************************
    // Node Options
    //*******************************************************
    $('#cpartners').on({
        click: function (e) {
            AddParent();
            return false;
        }
    }, '#aparent');

    $('#cpartners').on({
        click: function (e) {
            // add new mother
            addParents(1); // 1: mother, 0: father
            return false;
        }
    }, '#aparent01');
    $('#cpartners').on({
        click: function (e) {
            // add new father
            addParents(0); // 1: mother, 0: father
            return false;
        }
    }, '#aparent02');
    //----------------------------------------------------------------
    // add partner // ex-partner
    //----------------------------------------------------------------
    $('#epartner').on({
        click: function (e) {
            AddPartner(0); // 0: partner, 1: ex-partner
            return false;
        }
    }, '#apartner');
    $('#epartner').on({
        click: function (e) {
            AddPartner(1); // 0: partner, 1: ex-partner
            return false;
        }
    }, '#aexpartner');
    //----------------------------------------------------------------
    // add brother / sister
    //----------------------------------------------------------------
    $('#cModal').on({
        click: function (e) {
            AddSiblings(0); // no parent connects
            return false;
        }
    }, '#asublings');
    // with parent connects
    $('#cModal').on({
        click: function (e) {
            $('#fseindex').html($(this).data('mid'));
            $('#fteindex').html($(this).data('fid'));
            AddSiblings(1); // parent connects
            return false;
        }
    }, '#asublings01');
    $('#cModal').on({
        click: function (e) {
            if (typeof $(this).data('mid') != 'undefined') {
                $('#fseindex').html($(this).data('mid'));
                AddSiblings(2); // with mother only
            } else if (typeof $(this).data('fid') != 'undefined') {
                $('#fteindex').html($(this).data('fid'));
                AddSiblings(3); // with father only
            }
            return false;
        }
    }, '.dsublings');
    //-----------------------------------------------------------------
    // add child without father
    //-----------------------------------------------------------------
    $('#cpartners').on({
        click: function (e) {
            AddChild(0, ''); // add child without mother or father
            return false;
        }
    }, '#achildnoftr');
    $('#cpartners').on({
        click: function (e) {
            if (typeof $(this).data('mid') != 'undefined') {
                $('#fseindex').html($(this).data('mid'));
                AddChild(1, '', 0); // with selected partner or ex partner
            }
            return false;
        }
    }, '.dpartner');
    $('#cpartners').on({
        click: function (e) {
            if (typeof $(this).data('mid') != 'undefined') {
                $('#fseindex').html($(this).data('mid'));
                AddChild(1, '', 1); // with selected partner or ex partner
            }
            return false;
        }
    }, '.dexpartner');

    $('#einfo').on({
        click: function (e) {
            if(!$('#emailInvalidError').hasClass("hide")) {
                return false;
            }
            $('#deathYearError').hide();
            var bmonth = trim($('#dbirthmon').val());
            var bday = trim($('#dbirthday').val());
            var byear = trim($('#dbirthyr').val());
            var dmonth = trim($('#ddeathmon').val());
            var dday = trim($('#ddeathday').val());
            var dyear = trim($('#ddeathyear').val());
            if(!$('#chkliving').is(":checked")) {
                let isDeathDateWrong = false;
                if(dyear) {
                    if(byear === dyear) {
                        if (dmonth) {
                            if (months.indexOf(bmonth) <= months.indexOf(dmonth)) {
                                if (dday) {
                                    if (bday >= dday) isDeathDateWrong = true;
                                }
                            }
                            else isDeathDateWrong = true;
                        }
                    }
                    else if(byear > dyear) isDeathDateWrong = true;
                }
                if(isDeathDateWrong) {
                    $('#deathYearError').show();
                    return false;
                }
            }
            let nodeid = $('#findex').text();
            let person = $('#' + nodeid);
            let gender = 'male';
            let isUpdated = !isAdmin;
            let photourl = '';
            if (typeof person.data('newphoto') !== 'undefined') {
                if(person.data('newphoto') != person.data('photo')) {
                    person.data('photo', person.data('newphoto'));
                }
                photourl = person.data('photo')
            }
            let pending = isAdmin ? '' : 'pending';
            if ($("#modalckfemale:checked").val() != undefined) gender = 'female';
            let { nodename, style } = createNodeStyle(false, {
                gender,
                isUpdated,
                photourl,
                sname: $('#txt_sname').val(),
                fname: $('#txt_fname').val(),
                name: trim(setName()),
                isApproved: person.data('isapproved'),
                isliving: $('#chkliving').is(":checked"),
                birthYear: trim($('#dbirthyr').val()),
                deathYear: trim($('#ddeathyear').val()),
                tpost: person.css('top').substring(0, person.css('top').length - 2),
                lpost: person.css('left').substring(0, person.css('left').length - 2)
            }, nodeid);
            person.html(nodename).removeAttr('style').css(style).removeClass("male female").addClass(pending);
            bindCollapsePersonEvent(nodeid);
            person.data('name', setName());
            person.data('fname', $('#txt_fname').val());
            person.data('sname', $('#txt_sname').val());
            person.data('gender', gender);
            person.data('isupdated', isUpdated);
            if ($("#modalckmale:checked").val() != undefined) {
                person.addClass('male');

            } else if ($("#modalckfemale:checked").val() != undefined) {
                person.addClass('female');
            }
            // birth date data processing
            person.data('dbirthmon', bmonth);
            person.data('dbirthday', bday);
            person.data('dbirthyr', byear);
            // living / death processing
            if ($('#chkliving').is(":checked"))
                person.data('isliving', '1');
            else {
                // person dead
                person.data('isliving', '0');
                person.data('ddeathmon', dmonth);
                person.data('ddeathday', dday);
                person.data('ddeathyear', dyear);
            }
            // contact info
            var cemail = trim($('#txt_email').val());
            // if (cemail != "")
                person.data('email', cemail);
            var cweb = trim($('#txt_website').val());
            // if (cweb != "")
                person.data('website', cweb);
            var ctel = trim($('#txt_tel').val());
            // if (ctel != "")
                person.data('tel', ctel);
            var mob = trim($('#txt_mobile').val());
            // if (mob != "")
                person.data('mobile', mob);
            // biographical info
            var bplace = trim($('#txt_bplace').val());
            // if (bplace != "")
                person.data('birthplace', bplace);
            var dplace = trim($('#txt_dplace').val());
            // if (dplace != "")
                person.data('deathplace', dplace);
            var profession = trim($('#txt_profession').val());
            // if (profession != "")
                person.data('profession', profession);
            var company = trim($('#txt_company').val());
            // if (company != "")
                person.data('company', company);
            var interests = trim($('#txt_interests').val());
            // if (interests != "")
                person.data('interests', interests);
            var bio = trim($('#txt_bio').val());
            // if (bio != "")
                person.data('bio', bio);

            var createdby = trim($('#createdby').val());
            if (createdby != "")
                person.data('createdby', createdby);

            var lastmodifiedby = trim($('#lastmodifiedby').val());
            if (lastmodifiedby != "")
                person.data('lastmodifiedby', lastmodifiedby);
            personChanged.push(nodeid);
            $('#cModal').modal('hide');
            window.jsPlumb.repaintEverything();
            return false;
        }
    }, '#btnmodok');
    $('#einfo').on({
        click: function (e) {
            var nodeid = $('#findex').text();
            let person = $('#' + nodeid);

            if(person.data('isnew') || isAdmin) {
                let allRelatedNodes =  iDs.filter((item) => item.eid.includes(nodeid + '-') && $('#' + item.eid).data('deleted') != 'yes');
                let msg = "Are you sure to delete this person?";

                if(allRelatedNodes.length) {
                    msg = "Are you sure to delete this person? This would also delete the child nodes as well if any.";
                }

                $('#confirm-user-node-delete .modal-body').text(msg);
                $('#confirm-user-node-delete').modal('show');
                $('#cModal').modal('hide');
            }
            return false;
        }
    }, '#btnmoddelete');
    $('#txtToEmail').on('input', function () {
        if(!validateEmail(this.value)) {
            $('#txtToEmailError').show()
        }
        else $('#txtToEmailError').hide();
    })
    $('#txt_email').on('input', function () {
        if(!validateEmail(this.value)) {
            $('#emailInvalidError').removeClass("hide");
        }
        else $('#emailInvalidError').addClass("hide");
    })
    $('#txt_fname').on('input', function () {
        $('#aheading').html(setName());
    })
    $('#txt_sname').on('input', function () {
        $('#aheading').html(setName());
    })
    $('#modaldmode').on({
        click: function (e) {
            togglePanel('', 0); // 0: edit mode
            return false;
        }
    }, '#modaleditinfo');
    $('#chkliving').change(function () {
        setDeathInput($(this).is(":checked"))
    });
    $('#cpartners').on({
        click: function (e) {
            AddPartner(0); // add partner
            var gender = $(this).data("gender");
            if (gender == 'mother')
                gender = 'm';
            else
                gender = 'f';
            AddChild(1, gender); // 0: without parent, with mother or father
            return false;
        }
    }, '#achildnfthr');
    $('#vcart').on({
        mouseover: function() {
            isDragging || $('#vcart').removeOverscroll();
        },
        mouseleave: function() {
            isDragging || $('#vcart').overscroll();
        }
    }, '.new');
    $('#vcart').on({
        mouseover: function() {
            isAdmin && (isDragging || $('#vcart').removeOverscroll());
        },
        mouseleave: function() {
            isAdmin && (isDragging || $('#vcart').overscroll());
        },
        click: function(e) {
            $('.window').each(function () {
                $(this).removeClass('active');
            });
            $(this).addClass('active');
        },
        dblclick: function (e) {
            let person = $('#' + $(this).data("id"));
            if(!person.data('isdataloaded')) {
                getPersonDetail($(this).data("id"), $(this).data("personid"), this);
            }
            else showDetailModal(this);
            return false;
        }
    }, '.window');
    //---------------------------------------------------------------
    // Modal Processings
    //---------------------------------------------------------------
    $('#change-in-info').on({
        click: function (e) {
            approveAllChanges(e)
        }
    }, '.btn-approve-all-changes');
    $('#change-in-info').on({
        click: function (e) {
            rejectAllChanges(e)
        }
    }, '.btn-reject-all-changes');
    $('#confirm-approve').on({
        click: function (e) {
            var nodeid = $('#findex').text();
            approveSinglePerson(nodeid)
        }
    }, '.single-approve');
    $('#confirm-approve').on({
        click: function (e) {
            var nodeid = $('#findex').text();
            approvePersonAndChild(nodeid)
        }
    }, '.all-approve');
    $('#confirm-reject').on({
        click: function (e) {
            var nodeid = $('#findex').text();
            let allRelatedNodes =  iDs.filter((item) => item.eid.includes(nodeid + '-'));

            if(allRelatedNodes.length) {
                let parentId = isParent(nodeid);
                if(parentId) personChanged.push(parentId);
                allRelatedNodes.push({eid: nodeid});
                for(let i = 0; i < allRelatedNodes.length ; i++) {
                    if($('#' + allRelatedNodes[i].eid).data('deleted') != 'yes') {
                        for(let j = 0; j < connectInstances.length; j++) {
                            if(connectInstances[j].sourceId == allRelatedNodes[i].eid) {
                                window.jsPlumb.detach(connectInstances[j]);
                                break;
                            }
                        }
                        for(let k = 0; k < iDs.length; k++) {
                            if(iDs[k].eid === allRelatedNodes[i].eid) {
                                personChanged.push(allRelatedNodes[i].eid);
                                iDs[k].isDelete = true;
                                break;
                            }
                        }
                        $('#' + allRelatedNodes[i].eid).data('deleted', 'yes');
                        $('#' + allRelatedNodes[i].eid).hide();
                        updateChangeInfo(allRelatedNodes[i].eid);
                    }
                }
                removeCollapseIconFromParent(nodeid);
                $("#reject-tree").show();
                setTimeout(function(){ $("#reject-tree").hide(); }, 2000);
                window.jsPlumb.repaintEverything();
                $('#confirm-reject').modal('hide');
            }
            else {
                let parentId = isParent(nodeid);
                if(parentId) personChanged.push(parentId);
                for(let i = 0; i < connectInstances.length; i++) {
                    if(connectInstances[i].sourceId == nodeid) {
                        window.jsPlumb.detach(connectInstances[i]);
                        break;
                    }
                }
                for(let i = 0; i < iDs.length; i++) {
                    if(iDs[i].eid === nodeid) {
                        personChanged.push(nodeid);
                        iDs[i].isDelete = true;
                        break;
                    }
                }
                removeCollapseIconFromParent(nodeid);
                $("#reject-tree").show();
                setTimeout(function(){ $("#reject-tree").hide(); }, 2000);
                $('#' + nodeid).data('deleted', 'yes');
                $('#' + nodeid).hide();
                updateChangeInfo(nodeid);
                $('#confirm-reject').modal('hide');
            }
        }
    }, '.btn-ok');
    $('#confirm-delete').on({
        click: function (e) {
            var nodeid = $('#findex').text();

            let allRelatedNodes =  iDs.filter((item) => item.eid.includes(nodeid + '-') && $('#' + item.eid).data('deleted') != 'yes');

            if(allRelatedNodes.length) {
                allRelatedNodes.push({eid: nodeid});
                for(let i = 0; i < allRelatedNodes.length ; i++) {
                    if($('#' + allRelatedNodes[i].eid).data('deleted') != 'yes') {
                        for(let j = 0; j < connectInstances.length; j++) {
                            if(connectInstances[j].sourceId == allRelatedNodes[i].eid) {
                                window.jsPlumb.detach(connectInstances[j]);
                            }
                        }
                        for(let k = 0; k < iDs.length; k++) {
                            if(iDs[k].eid === allRelatedNodes[i].eid) {
                                iDs[k].isDelete = true;
                                break;
                            }
                        }
                        personChanged.push(allRelatedNodes[i].eid);
                        $('#' + allRelatedNodes[i].eid).data('deleted', 'yes');
                        $('#' + allRelatedNodes[i].eid).hide();
                    }
                }
                removeCollapseIcon(nodeid);
                window.jsPlumb.repaintEverything();
                $("#delete-tree").text('Persons have been deleted').show();
                setTimeout(function(){ $("#delete-tree").hide(); }, 2000);
                $('#confirm-delete').modal('hide');
            }
            else {
                for(let i = 0; i < connectInstances.length; i++) {
                    if(connectInstances[i].sourceId == nodeid) {
                        window.jsPlumb.detach(connectInstances[i]);
                    }
                }
                for(let i = 0; i < iDs.length; i++) {
                    if(iDs[i].eid === nodeid) {
                        iDs[i].isDelete = true;
                        break;
                    }
                }
                $("#delete-tree").text($("#" + nodeid).data('fname') + ' has been deleted').show();
                setTimeout(function(){ $("#delete-tree").hide(); }, 2000);
                personChanged.push(nodeid);
                $('#' + nodeid).data('deleted', 'yes');
                $('#' + nodeid).hide();
                removeCollapseIcon(nodeid);
                $('#confirm-delete').modal('hide');
            }
        }
    }, '.btn-ok');
    $('#confirm-user-node-delete').on({
        click: function (e) {
            let nodeid = $('#findex').text();
            let person = $('#' + nodeid);
            if(person.data('isnew') || isAdmin) {
                let allRelatedNodes =  iDs.filter((item) => item.eid.includes(nodeid + '-') && $('#' + item.eid).data('deleted') != 'yes');

                allRelatedNodes.push({eid: nodeid});
                for(let j = 0; j < allRelatedNodes.length ; j++) {
                    let selectedPerson = $('#' + allRelatedNodes[j].eid);
                    if(selectedPerson.data('deleted') != 'yes') {
                        if(selectedPerson.data('isnew')) personChanged = personChanged.filter(p => p !== allRelatedNodes[j].eid);
                        else {
                            selectedPerson.data('deleted', 'yes');
                            personChanged.push(allRelatedNodes[j].eid);
                        }
                        for(let i = 0; i < iDs.length; i++) {
                            if(iDs[i].eid === allRelatedNodes[j].eid) {
                                iDs.splice(i, 1);
                                break;
                            }
                        }

                        for(let i = 0; i < nConnects.length; i++) {
                            if(nConnects[i].source === allRelatedNodes[j].eid) {
                                if(selectedPerson.data('isnew')) nConnects.splice(i, 1);
                                break;
                            }
                        }

                        for(let i = 0; i < connectInstances.length; i++) {
                            if(connectInstances[i].sourceId === allRelatedNodes[j].eid) {
                                window.jsPlumb.detach(connectInstances[i]);
                            }
                        }
                        selectedPerson.hide();
                    }
                }
                removeCollapseIconFromParent(nodeid);
                $('#cModal').modal('hide');
                window.jsPlumb.repaintEverything();
            }
            $('#confirm-user-node-delete').modal('hide');
        }
    }, '.btn-ok');
    $('#modaldmode').on({
        click: function (e) {
            var nodeid = $('#findex').text();

            let allRelatedNodes =  iDs.filter((item) => item.eid.includes(nodeid + '-') && $('#' + item.eid).data('deleted') != 'yes');
            let msg = "Are you sure to delete this person?";

            if(allRelatedNodes.length) {
                msg = "Are you sure to delete this person? This would also delete the child nodes as well if any.";
            }

            $('#confirm-delete .modal-body').text(msg);
            $('#confirm-delete').modal('show');
            $('#cModal').modal('hide');
            return false;
        }
    }, '#modaldelete');
    $('.navbar-nav').on({
        click: function (e) {
            $("li").removeClass("active");
            $(this).addClass("active");
        }
    }, 'li');
    $('#cModal').on({
        click: function (e) {
            rpanels();
            return false;
        }
    }, '.acancel');

    $('#cModal').on({
        click: function (e) {
            prepareParentOptions();
            return false;
        }
    }, '#_parentOptions');

    $('#cModal').on({
        click: function (e) {
            $('#epartner').show();
            $('#einfo').hide();
            $('#esubling').hide();
            $('#inviteLink').hide();
            return false;
        }
    }, '#_partnerOptions');

    $('#cModal').on({
        click: function (e) {
           // alert(1);
            $('#epartner').hide();
            $('#einfo').hide();
            $('#esubling').hide();
            $('#inviteLink').show();
            var nodeid = $('#findex').text();
            let node = $('#' + nodeid);

            $('#txtTo').val($(node).data('fname'));
            $('#txtLink').val(window.location+'?nodeid='+nodeid);

            return false;
        }
    }, '#_inviteOptions');


    $('#cModal').on({
        mouseenter: function () {
            $(".dur").show();
        },

        mouseleave: function () {
            $(".dur").hide();
        }
    }, '#_tThumb');

    $('#cModal').on({
        click: function (e) {
            $('#inviteLink').hide();
            prepareSiblingOptions();
            return false;
        }
    }, '#_siblingOptions');

    $('#cModal').on({
        click: function (e) {
            $('#inviteLink').hide();
            prepareChildOptions();
            return false;
        }
    }, '#_childOptions');

    $('#tcontainer').on({
        click: function (e) {
            window.open(dn + 'print.php?fid=' + familyID, "_blank", "toolbar=no, scrollbars=no, resizable=no, top=500, left=500, width=1100, height=700");
            return false;
        }
    }, '#_printTree');
    $('#gender-edit').on({
        click: function (e) {
            let nodeid = $('#findex').text();
            let femaleNodeId = `${nodeid}-2f`;
            let found = familyTreeObj.persons.find(person => person.nodeid.includes(femaleNodeId));
            if(!found) {
                found = personChanged.find(person => person.includes(femaleNodeId));
            }
            if(found) {
                $('#gender-error-msg').show();
                return false;
            }
            else return true;
        }
    }, 'input[type = "radio"]');
    //*********************************************************
    // JS Plumb Options
    //*********************************************************
    window.jsPlumb.ready(function () {
        window.jsPlumb.reset();
        destroy();
        familyID = 1;
        if (familyID > 0) {
            LoadData(familyID);
        } else {
            AddDiv(conWidth, conHeight, 0, 0, '', 'Me', '1m', 0);
        }
    });
}

function removeCollapseIconFromParent(nodeid) {
    if(nodeid) {
        let parentNodeId = nodeid.split('-');
        parentNodeId = parentNodeId.slice(0, parentNodeId.length - 1).join('-');
        let allRelatedNodes = nConnects.filter((item) => item.dest === parentNodeId);
        if(!allRelatedNodes.length) {
            $( '#collapse-' + parentNodeId).remove();
        }
    }
}

function showDetailModal(self) {
    // if($(self).data("isapproved") !== false) {
    // reset modal form
    $('#modalfrm')[0].reset();
    // toggle mode();
    togglePanel(self, 2); // type: auto
    // load current node data
    loadModalData(self);
    $('#txtToEmail').val('');
    $('#txtExtraMsg').val('');
    $('#txtToEmailError').hide();
    $('#gender-error-msg').hide();
    $('#emailInvalidError').addClass("hide");
    if($(self).data('gender') === "female") {
        let sourceNode = nConnects.find(connect => connect.source === $(self).data('id'));
        if(sourceNode && sourceNode.relation.toLowerCase() == "partner") {
            $('#gender-edit').hide();
        }
        $('#modalp1').hide();
        $('#modalp2').hide();
        $('#modalp3').hide();
        $('#modalp4').hide();
    }
    else {
        $('#gender-edit').show();
        $('#modalp1').show();
        $('#modalp2').show();
        $('#modalp3').show();
        $('#modalp4').show();
    }
    if(isParent($(self).data("id"))) {
        $('#modalp1').hide();
    }
    else {
        $('#modalp1').show();
    }

    // if most top node
    if($(self).data("id") == '1m') {
        $('#modalp1').hide();
    }
    var gd = $(self).data('gender');
    if (gd == 'male')
        $("#modalckmale").prop("checked", true);
    else
        $("#modalckfemale").prop("checked", true);
    // generation restrictions
    /*if(maxGen > 0 && genCounter >= (maxGen -1))
     {
     // restrict increasing generation
     $('#modalp1').hide();
     $('#modalp4').hide();
     }*/
    //$('#vinfo').html($(self).attr('id'));
    //var values = "<strong>ID: </strong> " + $(self).data("id") + "<br /><strong>Name:</strong> " + $(self).data("name") + "<br /><strong>Gender: </strong> " + $(this).data("gender");
    $('#findex').html($(self).data("id"));
    var childPos = $(self).offset();
    var parentPos = $('.vcart-inner').offset();
    var childOffset = {
        top: childPos.top - parentPos.top,
        left: childPos.left - parentPos.left
    }
    $('#postop').html(childOffset.top);
    $('#posleft').html(childOffset.left);
    $('#aheading').html(genFullName(self));
    $('#cModal').modal({ keyboard: false, backdrop: 'static' });
    rpanels();
    // }

    //$('#vinfo').html(values);
}

function removeCollapseIcon(nodeid) {
    let parentId = '';
    for(let i = 0; i < nConnects.length; i++) {
        if(nConnects[i].source === nodeid) {
            parentId = nConnects[i].dest;
            break;
        }
    }
    if(parentId) {
        let found = false;
        for(let i = 0; i < nConnects.length; i++) {
            if(nConnects[i].dest === parentId && $('#' + nConnects[i].source).data('deleted') !== 'yes') {
                found = !found;
                break;
            }
        }
        if(!found) {
            $('#collapse-' + parentId).hide();
        }
    }
}

function loadInit() {
    if (readOnly) {
        $("#vcart").overscroll();
        $("#modaltopnav").hide();
    }
    $("#vcart").overscroll();
    $("#vcart").scrollTop(((getHeight() + conHeight) / 2) - ($("#vcart").height() / 2));
    $("#vcart").scrollLeft(((getWidth() + conWidth) / 2) - ($("#vcart").width() / 2));
}

function escapeHtml(text) {
    var map = {
        '<': '&lt;',
        '>': '&gt;'
    };
    if(text && typeof text === 'string') return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    return text;
}

function trim(val) {
    if(typeof val === "string") return escapeHtml(val.trim());
    return val;
}
// 0: edit mod, 1: display mode, 2 : auto
function togglePanel(obj, type) {
    if(!isAdmin && !$(obj).data('isnew')) {
        $('#btnmoddelete').hide();
    }
    else $('#btnmoddelete').show();
    if(!obj) {
        $('#findex').html() === "1m" && $('#btnmoddelete').hide();
    }
    if (type == 2) {
        if (typeof $(obj).data('isupd') != 'undefined') {
            // display mode
            $('#modalemode').hide();
            getNodeDisplay(obj);
        } else {
            $('#modalemode').show();
            $('#modaldmode').hide();
            // remove photo if exist
            var photourl = defaultThumbUrl;
            $('#deleteImage').css("visibility", "visible");
            if (typeof $(obj).data('photo') != 'undefined')
                var photourl = $(obj).data('photo');
            else $('#deleteImage').css("visibility", "hidden");
            $('#modaledchange').attr('src', photourl);
        }
    } else if (type == 0) {
        // edit mode
        $('#modalemode').show();
        $('#modaldmode').hide();
    } else if (type == 1) {
        // display mode
        $('#modalemode').hide();
        getNodeDisplay(obj);
    }
}

function isParent(nodeid) {
    let dest = '';
    for(let i = 0; i < nConnects.length; i++) {
        if(nConnects[i].source === nodeid) {
            dest = nConnects[i].dest;
            break;
        }
    }
    return dest;
}

function getNodeItem(caption, name) {
    var str = '';
    if(name) {
        str = '<div class="row item_pad"><div class="col-md-3">';
        str += caption;
        str += '</div><div class="col-md-9" style="word-break: break-word">';
        str += escapeHtml(name);
        str += '</div></div>';
    }
    return str;
}


function getNodeDisplay(obj) {
    let node = $(obj);
    node.data('photo') ? $('#deleteImage').css("visibility", "visible") : $('#deleteImage').css("visibility", "hidden");
    let photourl = node.data('photo') ? node.data('photo') : defaultThumbUrl;
    if(photourl){
        $('#modaledchange').attr('src',photourl);
    }
    let str = `<div class="row">
                  <div class="col-md-3">
                    <div class="pd_5">
                      <img id="imgFileUpload" src="${photourl}"  style="width:100px; height:100px;"  alt="Profile Photo" class="img-rounded">
                      <p style="font-size:10px; width: 100px; text-align: center;">Max File Size: 2MB</p>
                   </div>
                  </div>
                  <div class="col-md-9">
                    <strong class="xxmedium-text bold">Personal Info</strong>`;
    let name = genFullName(obj);
    if (name !== "")
        str += getNodeItem('Name', name);
    let gender = trim(node.data('gender'));
    if (gender !== "")
        str += getNodeItem('Gender', gender);

    ////////////  Birth date and Death Date section  ////////////////
    let isliving = true;
    if (node.data('isliving') == 0) isliving = false;

    if (typeof node.data('dbirthday') !== 'undefined' || typeof node.data('dbirthmon') !== 'undefined' || typeof node.data('dbirthyr') !== 'undefined') {
        let DOB = '';
        if(node.data('dbirthmon')) DOB += node.data('dbirthmon');
        if(node.data('dbirthday')) DOB += "-" + node.data('dbirthday');
        if(node.data('dbirthyr'))  DOB += "-" + node.data('dbirthyr');

        str += getNodeItem('Date of birth', DOB);
    }

    if (isliving) {
        str += getNodeItem('Is Alive', "Yes");
    } else {
        if (typeof node.data('ddeathday') !== 'undefined' || typeof node.data('ddeathmon') !== 'undefined' || typeof node.data('ddeathyear') !== 'undefined') {
            let DOD = '';
            if(node.data('ddeathmon'))  DOD += node.data('ddeathmon');
            if(node.data('ddeathday'))  DOD += "-" + node.data('ddeathday');
            if(node.data('ddeathyear')) DOD += "-" + node.data('ddeathyear');

            str += getNodeItem('Death Date', DOD);
        }
    }
    ////////////  Birth date and Death Date section  ////////////////

    str += '<hr />';
    str += '<strong class="xxmedium-text bold">Contact Info</strong>';
    // contact information
    if (typeof node.data('email') !== 'undefined')
        str += getNodeItem('Email', $(obj).data('email'));
    if (typeof node.data('website') !== 'undefined')
        str += getNodeItem('Website', $(obj).data('website'));
    if (typeof node.data('tel') !== 'undefined')
        str += getNodeItem('Home Tel', $(obj).data('tel'));
    if (typeof node.data('mobile') != 'undefined')
        str += getNodeItem('Mobile', $(obj).data('mobile'));
    str += '<hr />';
    str += '<strong class="xxmedium-text bold">Biographical</strong>';
    if (typeof node.data('birthplace') !== 'undefined')
        str += getNodeItem('Birth Place', node.data('birthplace'));
    if (typeof node.data('deathplace') !== 'undefined')
        str += getNodeItem('Death Place', node.data('deathplace'));
    if (typeof node.data('profession') !== 'undefined')
        str += getNodeItem('Profession', node.data('profession'));
    if (typeof node.data('company') !== 'undefined')
        str += getNodeItem('Company', node.data('company'));
    if (typeof node.data('interests') !== 'undefined')
        str += getNodeItem('Interests', node.data('interests'));
    if (typeof node.data('bio') !== 'undefined' && node.data('bio'))
        str += getNodeItem('Bio Info', node.data('bio'));
    str += '<hr />';
    str += '<div class="row"><div class="col-lg-12">';
    if (node.data("isapproved") !== false && !node.data("ischange") && !readOnly) {
        str += '<button id="modaleditinfo" class="btn btn-sm btn-app btn-edit edit-info">Edit Information</button>&nbsp;';
        if (isParent(node.attr('id')) && isAdmin)
            str += '<button id="modaldelete" class="btn btn-danger btn-sm btn-app">Delete</button>&nbsp;';
    }
    str += '<button class="btn btn-sm btn-app cancel" data-dismiss="modal" aria-hidden="true">Cancel</button>';
    str += '<hr />';
    str += '</div>'; // close col-md-9
    str += '</div>'; // close row
    $('#modaldmode').html(str);
    $('#modaldmode').show(); // display if hidden
}

function setDeathInput(isLiving) {
    if(isLiving) {
        $('#death_place').addClass('hide');
        $('#modaledeath').hide();
    }
    else {
        $('#death_place').removeClass('hide');
        $('#modaledeath').show();
    }
}

function loadModalData(obj) {
    // photo url
    var photourl = dn + 'images/avatar.png';
    if (typeof $(obj).data('photo') != 'undefined')
        photourl = $(obj).data('photo');
    if (typeof $(obj).data('fname') != 'undefined')
        $('#txt_fname').val($(obj).data('fname'));
    if (typeof $(obj).data('sname') != 'undefined')
        $('#txt_sname').val($(obj).data('sname'));
    if (typeof $(obj).data('isupd') != 'undefined') {
        if ($(obj).data('gender') == 'male')
            $("#modalckmale").prop("checked", true);
        else
            $("#modalckfemale").prop("checked", true);
    }
    if (typeof $(obj).data('dbirthmon') != 'undefined') {
        $('#dbirthmon').val($(obj).data('dbirthmon'));
    }
    if (typeof $(obj).data('dbirthday') != 'undefined') {
        $('#dbirthday').val($(obj).data('dbirthday'));
    }
    if (typeof $(obj).data('dbirthyr') != 'undefined') {
        $('#dbirthyr').val($(obj).data('dbirthyr'));
    }
    var isliving = true;
    if ($(obj).data('isliving') == 0) {
        isliving = false;
        if (typeof $(obj).data('ddeathmon') != 'undefined') {
            $('#ddeathmon').val($(obj).data('ddeathmon'));
        }
        if (typeof $(obj).data('ddeathday') != 'undefined') {
            $('#ddeathday').val($(obj).data('ddeathday'));
        }
        if (typeof $(obj).data('ddeathyear') != 'undefined') {
            $('#ddeathyear').val($(obj).data('ddeathyear'));
        }
    }
    setDeathInput(isliving);
    $("#chkliving").prop("checked", isliving);
    // contact information
    if (typeof $(obj).data('email') != 'undefined')
        $('#txt_email').val($(obj).data('email'));
    if (typeof $(obj).data('website') != 'undefined')
        $('#txt_website').val($(obj).data('website'));
    if (typeof $(obj).data('tel') != 'undefined')
        $('#txt_tel').val($(obj).data('tel'));
    if (typeof $(obj).data('mobile') != 'undefined')
        $('#txt_mobile').val($(obj).data('mobile'));
    // biographical information
    if (typeof $(obj).data('birthplace') != 'undefined')
        $('#txt_bplace').val($(obj).data('birthplace'));
    if (typeof $(obj).data('deathplace') != 'undefined')
        $('#txt_dplace').val($(obj).data('deathplace'));
    if (typeof $(obj).data('profession') != 'undefined')
        $('#txt_profession').val($(obj).data('profession'));
    if (typeof $(obj).data('company') != 'undefined')
        $('#txt_company').val($(obj).data('company'));
    if (typeof $(obj).data('interests') != 'undefined')
        $('#txt_interests').val($(obj).data('interests'));
    if (typeof $(obj).data('bio') != 'undefined')
        $('#txt_bio').val($(obj).data('bio'));
    if (typeof $(obj).data('createdby') != 'undefined')
        $('#createdby').val($(obj).data('createdby'));
    if (typeof $(obj).data('lastmodifiedby') != 'undefined')
        $('#lastmodifiedby').val($(obj).data('lastmodifiedby'));
    if (typeof $(obj).data('isapproved') != 'undefined')
        $('#isapproved').val($(obj).data('isapproved'));
    if (typeof $(obj).data('ischange') != 'undefined')
        $('#ischange').val($(obj).data('ischange'));

}

function genFullName(obj) {
    let node = $(obj);

    let fullname = "";
    if(node.data('fname')) fullname = node.data('fname');
    if(node.data('sname')) fullname = `${fullname} ${node.data('sname')}`;
    if(!trim(fullname)) fullname = node.data("name");

    return escapeHtml(fullname);
}

function genFirstName(obj) {
    var fullname = "";
    if (typeof $(obj).data('fname') != 'undefined')
        fullname = escapeHtml($(obj).data('fname'));
    if (trim(fullname) == "")
        fullname = escapeHtml($(obj).data("name"));
    return fullname;
}

function setName() {
    return escapeHtml($('#txt_fname').val()) + ' ' + escapeHtml($('#txt_sname').val());
}

function rpanels() {
    $('#epartner').hide();
    $('#einfo').show();
    $('#esubling').hide();
    $('#inviteLink').hide();
}

function getWidth() {
    return $("#chart-demo").width() - conHeight;
}

function getHeight() {
    return $("#chart-demo").height() - conHeight;
}

function isEven(n) {
    return parseFloat(n) && (n % 2 == 0);
}

function isOdd(n) {
    return parseFloat(n) && (n % 2 == 1);
}
// add child
function AddChild(type, gender, ptype) {
    var diff = 0; // bottom
    var partindex = 6; // child with partner
    var caption = "Child";
    var rel = 3; // connect actions
    if (type == 1) {
        if (ptype == 1) {
            rel = 11; // child with ex - partner
            partindex = 7; // child with ex - partner
        } else {
            rel = 6; // child with partner
        }
    }
    if (rel == 6)
        diff = (conWidth + offsetdiff);
    else if (rel == 11)
        diff = -(conWidth + offsetdiff);
    var sid = $('#findex').html(); // source node id
    var childPos = $('#' + sid).offset();
    var parentPos = $('.vcart-inner').offset();
    var childOffset = {
        top: childPos.top - parentPos.top,
        left: childPos.left - parentPos.left
    }
    var t = childOffset.top + 150;
    var l = childOffset.left - diff;
    var pid = sid + '-' + defaultUserID + partindex; // 6 child
    // var g = $('#' + sid).data('gender');
    // //var partid = '-' + partindex; // partner id
    // if (gender == "") {
    //     if (g == 'male') {
    //         pid = pid + 'f';
    //         g = 'female';
    //         // partid = partid + 'm';
    //     } else {
    //         pid = pid + 'm';
    //         g = 'male';
    //         // partid = partid + 'f';
    //     }
    // } else {
    //     if (gender == 'f')
    //         g = 'female';
    //     else
    //         g = 'male';
    //     pid = pid + gender;
    // }
    var g = 'male';
    pid = pid + 'm';
    if ($('#' + pid).length > 0) {
        // 50 occurances
        var x = 50;
        var ii = 1;
        var isfound = false;
        while (x > 0) {
            if ($('#' + pid + '' + x).length > 0) {
                var cid = x + 1;
                pid = pid + cid;
                if (rel == 11) // ex - partner
                {
                    var exptr = $('#fseindex').html();
                    setOffset(exptr, 0, (conWidth + offsetdiff));
                    l = l + ((conWidth + offsetdiff) * (cid)); // left side
                } else if (rel == 6) //partner
                {
                    var exptr = $('#fseindex').html();
                    setOffset(exptr, 0, -(conWidth + offsetdiff));
                    l = l - ((conWidth + offsetdiff) * (cid)); // left side
                } else {
                    //if(isOdd(x))
                    l = l + ((conWidth + offsetdiff) * (cid)); // left side
                }
                isfound = true;
                continue;
            }
            x = x - 1;
        }
        if (!isfound) {
            if (rel == 11) {
                var exptr = $('#fseindex').html();
                // set offset of ex-partner
                setOffset(exptr, 0, (conWidth + offsetdiff));
                // retrieve offset of last child node
                l = l + ((conWidth + offsetdiff) * 1);
            } else if (rel == 6) {
                var exptr = $('#fseindex').html();
                setOffset(exptr, 0, -(conWidth + offsetdiff));
                l = l - ((conWidth + offsetdiff) * 1);
            } else {
                l = l + ((conWidth + offsetdiff) * 1);
            }
            pid = pid + 1;
        }
    }
    var name = genFirstName('#' + sid);
    AddDiv(conWidth, conHeight, t, l, g, caption + ' of ' + name, pid, rel);
    $('#cModal').modal('hide');
}

function setOffset(id, tdiff, ldiff) {
    var oset = $('#' + id).offset();
    var tpost = oset.top;
    var lpost = oset.left;
    tpost = tpost + tdiff;
    lpost = lpost + ldiff;
    $("#" + id).offset({
        top: tpost,
        left: lpost
    })
}

function addPerson(personInfo) {
    var person = {
        "userId": 2,
        "familyTreeId": 1,
        "firstName": "Mal",
        "lastName": "Lassss",
        "fname": "fname",
        "sname": "sname",
        "lpost": "2301.9851684570312",
        "tpost": "2794.9998779296875",
        "nodeid": "1m-6f-6m",
        "email": "test@hotmail.com",
        "company": "ABC Company",
        "address1": "address1",
        "personRelation": {
            "familyTreeId": 1,
            "personId": 2,
            "partnerId": 0,
            "relation": "CHILD",
            "sname": "sname",
            "dname": "dname",
            "source": "1m-6f-6m",
            "sourcepos": "TopCenter",
            "dest": "1m-6f",
            "destpos": "BottomCenter"
        }
    };
    // PersonService.addPerson(person)
    //     .then((response) => {
    //         alert(response);
    //     });

}
// add both father / mother
function AddParent() {
    var sid = $('#findex').html();
    var childPos = $('#' + sid).offset();
    var parentPos = $('.vcart-inner').offset();
    var childOffset = {
        top: childPos.top - parentPos.top,
        left: childPos.left - parentPos.left
    }
    var t = childOffset.top - (conHeight + 123);
    var fl = childOffset.left - (conWidth + 50);
    var pid = sid + '-' + defaultUserID + '5f'; // -5f -> parent female
    AddDiv(conWidth, conHeight, t, fl, 'female', 'Mother of ' + genFirstName('#' + sid), pid, 1);
    var ml = childOffset.left + (conWidth + 50);
    pid = sid + '-' + defaultUserID + '5m'; // -5f -> parent male
    if ($('#' + pid).length == 0)
        AddDiv(conWidth, conHeight, t, ml, 'male', 'Father of ' + genFirstName('#' + sid), pid, 1);
    $('#cModal').modal('hide');
}
// add new father / mother
// type = 0 (male), 1: (female)
function addParents(type) {
    // var diff = (conWidth - 275); // right side
    var diff = (conWidth - 80); // right side
    var caption = "Father";
    if (type == 1) {
        diff = (conWidth + 75);
        caption = "Mother";
    }
    var partindex = 5; // siblings
    var rel = 7; // single father or mother
    var sid = $('#findex').html(); // source node id
    var childPos = $('#' + sid).offset();
    var parentPos = $('.vcart-inner').offset();
    var childOffset = {
        top: childPos.top - parentPos.top,
        left: childPos.left - parentPos.left
    }
    var t = childOffset.top - (conHeight + 90);
    var l = childOffset.left - diff;
    var pid = sid + '-' + partindex; // 2 -> partner // current nod id
    var g = 'male';
    if (type == 1) {
        pid = pid + 'f';
        g = 'female';
    } else {
        pid = pid + 'm';
    }
    if ($('#' + pid).length > 0) {
        // 50 occurances
        var x = 50;
        var isfound = false;
        while (x > 0) {
            if ($('#' + pid + '' + x).length > 0) {
                var cid = x + 1;
                pid = pid + cid;
                if (type == 1)
                    l = l - (conWidth + 20) * (cid);
                else
                    l = l + (conWidth + 20) * (cid);
                isfound = true;
                continue;
            }
            x = x - 1;
        }
        if (!isfound) {
            pid = pid + '1';
            if (type == 1)
                l = l - ((conWidth + 20) * 1);
            else
                l = l + ((conWidth + 20) * 1);
        }
    }
    var name = genFirstName('#' + sid);
    AddDiv(conWidth, conHeight, t, l, g, caption + ' of ' + name, pid, rel);
    $('#cModal').modal('hide');
}
// add brother / sister
// type 0: no parent connects, 1: parent (mother / father connects)
function AddSiblings(type) {
    var personInfo = {};

    //alert('AddSiblings');

    //addPerson(personInfo);

    var diff = (conWidth - 380); // right side
    var partindex = 4; // siblings
    var caption = "Sibling";
    var rel = 2; // connect actions
    if (type == 1)
        rel = 8; // me -> sibling -> father / mother (connect)
    else if (type == 2)
        rel = 9; // me - sibling -> selected mother
    else if (type == 3)
        rel = 10; // me - sibling - selected father
    //var t = parseInt($('#postop').html()); // - 100; // on same line
    //var l = parseInt($('#posleft').html()) - diff;
    var sid = $('#findex').html(); // source node id
    //alert($('#' + sid).data('fname'));
    var childPos = $('#' + sid).offset();
    var parentPos = $('.vcart-inner').offset();
    var childOffset = {
        top: childPos.top - parentPos.top,
        left: childPos.left - parentPos.left
    }
    var t = childOffset.top + 10;
    var l = childOffset.left - diff - 70;

    sid = sid.split('-');
    sid.splice(-1,1);
    sid = sid.join('-');

    var pid = sid + '-' + defaultUserID + partindex; // 2 -> partner // current nod id
    // var g = $('#' + sid).data('gender');
    // //var partid = '-' + partindex; // partner id
    // if (g == 'male') {
    //     pid = pid + 'f';
    //     g = 'female';
    //     // partid = partid + 'm';
    // } else {
    //     pid = pid + 'm';
    //     g = 'male';
    //     // partid = partid + 'f';
    // }
    var g = 'male';
    pid = pid + 'm';
    if ($('#' + pid).length > 0) {
        // 50 occurances
        var x = 50;
        var isfound = false;
        while (x > 0) {
            if ($('#' + pid + '' + x).length > 0) {
                var cid = x + 1;
                pid = pid + cid;
                l = l + (conWidth + 20) * (cid);
                isfound = true;
                continue;
            }
            x = x - 1;
        }
        if (!isfound) {
            pid = pid + '1';
            l = l + ((conWidth + 20) * 1);
        }
    }
    var name = genFirstName('#' + sid);
    AddDiv(conWidth, conHeight, t, l, g, caption + ' of ' + name, pid, rel);
    $('#cModal').modal('hide');

}

// type: 0-> partner, 1->ex-partner
function AddPartner(type) {
    var diff = (conWidth + (conWidth * 1)); // left side
    var partindex = 2; // 2: partner, 3: ex-partner
    var caption = "Partner";
    var rel = 4; // partner action (used to generate connects / relationship)
    if (type == 1) {
        diff = (conWidth - (conWidth * 3)); // right side
        partindex = 3;
        caption = "Ex Partner";
        rel = 5;
    }
    var sid = $('#findex').html(); // source node id
    // check if creating partner for already child element
    var childPos = $('#' + sid).offset();
    var parentPos = $('.vcart-inner').offset();
    var childOffset = {
        top: childPos.top - parentPos.top,
        left: childPos.left - parentPos.left
    }
    var t = childOffset.top + 10.5;
    var l = childOffset.left;
    // if (sid.indexOf("1m-6f") != -1 || sid.indexOf("1m-6m") != -1) {
        // setOffset(sid, 100, 0); // down child below
        // t = t + 100;
    // }
    t = t; // on same line
    l = l - diff; //
    //var t = parseInt($('#postop').html()); // + 100; // on same line
    //var l = parseInt($('#posleft').html()) - diff;
    var pid = sid + '-' + defaultUserID + partindex; // 2 -> partner // current nod id
    var g = $('#' + sid).data('gender');
    //var partid = '-' + partindex; // partner id
    if (g == 'male') {
        pid = pid + 'f';
        g = 'female';
        // partid = partid + 'm';
    } else {
        pid = pid + 'm';
        g = 'male';
        // partid = partid + 'f';
    }
    if ($('#' + pid).length > 0) {
        // 50 occurances
        var x = 50;
        var isfound = false;
        while (x > 0) {
            if ($('#' + pid + '' + x).length > 0) {
                var cid = x + 1;
                pid = pid + cid;
                t = t + (conHeight + 40) * (cid);
                isfound = true;
                continue;
            }
            x = x - 1;
        }
        if (!isfound) {
            pid = pid + '1';
            t = t + (conHeight + 40);
        }
    }
    var name = genFirstName('#' + sid);
    AddDiv(conWidth, conHeight, t, l, g, caption + ' of ' + name, pid, rel);
    $('#fseindex').html(pid);
    $('#cModal').modal('hide');
}

function genPlumConnect(id, dest, sourcepos, destpos) {
    if(id && dest && sourcepos && destpos) {
        let instance = window.jsPlumb.connect({
            source: id,
            target: dest,
            detachable: false,
            reattach:true,
            paintStyle: {
                strokeStyle: connectsConfig.strokeColor,
                lineWidth: connectsConfig.strokeLineWidth
            },
            hoverPaintStyle: {
                strokeStyle: connectsConfig.hoverPaintStyle,
                lineWidth: connectsConfig.hoverstrokeLineWidth
            },
            dragOptions: {
                cursor: "pointer",
                zIndex: 2000
            },
            endpoint: "Blank",
            anchors: [sourcepos, destpos],
            connector: [connectsConfig.connectStyle, flowchartSettings]
        });
        connectInstances.push(instance);
    }
}
// rel: 0: none, 1: parent, 2: siblings, 3: child, 4: partner, 5: ex partner
function AddDiv(w, h, t, l, c, txt, id, rel) {
    if (readOnly)
        return; // don't create any item if readonly
    if ($('#' + id).length > 0)
        return; // don't create any item if already exist
    var cwidth = 0;
    if (l == 0) cwidth = getWidth() / 2;
    else cwidth = l;
    var cheight = 0;
    if (t == 0)
        cheight = getHeight() / 2;
    else
        cheight = t;
    var css = "male";
    var gender = "male";
    if (c != "") {
        gender = c;
        css = c;
    }
    var cap = '';
    var sname = '';
    if (txt != "")
        cap = txt;
    if(id.includes("1m-6f-6f3")) {
        sname = "Dadabhoy"
    }
    else if(id.includes("1m-6f-6f2")) {
        sname = "Mohammady"
    }
    var dUser = false;
    if (cap == 'Me') {
        if (defaultFName != "")
            cap = defaultFName;
        else if (defaultUName != "")
            cap = defaultUName;
        css = css + " author";
        dUser = true;
    }
    let { nodename, style } = createNodeStyle(false, {
        gender,
        sname: sname,
        fname: cap,
        name: cap,
        isApproved: isAdmin || 0,
        isliving: true,
        birthYear: '',
        deathYear: '',
        tpost: cheight,
        lpost: cwidth
    }, id);
    var Div = $('<div>', {
        id: id
    }, {
        class: 'window'
    }).html(nodename).css(style).attr("data-id", id).appendTo('#chart-demo');
    var sourceid = $('#findex').html();
    switch (rel) {
        case 1:
            // parents
            var anchorPos = "Right";
            var relcap = "Mother";
            if (css == "male") {
                // add separate connection between father and mother
                var motherid = sourceid + '-5f';
                genPlumConnect(id, motherid, "Left", "Right");
                // store connection info in array
                prepareConnectInfo(id, motherid, "Left", "Right", "Husband");
                // anchor position for parent / child connect / mother left, father right (default monther)
                anchorPos = "Left";
                relcap = "Father";
                genCounter++; // count once for both mother / father
            }
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, anchorPos, "TopCenter");
            prepareConnectInfo(id, sourceid, anchorPos, "TopCenter", relcap);
            break;
        case 4:
            // partner
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "Right", "Left");
            prepareConnectInfo(id, sourceid, "Right", "Left", "Partner");
            break;
        case 5:
            // ex partner
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "Left", "Right");
            prepareConnectInfo(id, sourceid, "Left", "Right", "Ex-Partner");
            break;
        case 2:
            let parentId = isParent(sourceid);
            if(parentId) {
                personChanged.push(parentId);
                genPlumConnect(id, parentId, "TopCenter", "BottomCenter");
                prepareConnectInfo(id, parentId, "TopCenter", "BottomCenter", "Child");
                break;
            }
            else {
                personChanged.push(sourceid);
                genPlumConnect(id, sourceid, "TopCenter", "TopCenter");
                prepareConnectInfo(id, sourceid, "TopCenter", "TopCenter", "Siblings");
                break;
            }
        case 3:
            // child
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "TopCenter", "BottomCenter");
            prepareConnectInfo(id, sourceid, "TopCenter", "BottomCenter", "Child");
            genCounter++;
            break;
        case 6:
            // me with child and partner
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "TopCenter", "Left");
            prepareConnectInfo(id, sourceid, "TopCenter", "Left", "Child");
            // my partner with child
            if ($('#fseindex').length > 0) {
                var partnerid = $('#fseindex').html();
                genPlumConnect(id, partnerid, "TopCenter", "Right");
                prepareConnectInfo(id, partnerid, "TopCenter", "Right", "Child");
            }
            genCounter++;
            break;
        case 11:
            // me with child and ex-partner
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "TopCenter", "Right");
            prepareConnectInfo(id, sourceid, "TopCenter", "Right", "Child");
            // my partner with child
            if ($('#fseindex').length > 0) {
                var partnerid = $('#fseindex').html();
                personChanged.push(partnerid);
                genPlumConnect(id, partnerid, "TopCenter", "Left");
                prepareConnectInfo(id, partnerid, "TopCenter", "Left", "Child");
            }
            genCounter++;
            break;
        case 7:
            // add single father or mother
            var anchorPos = "Right";
            var relation = "Mother";
            if (css == "male") {
                anchorPos = "Left";
                relation = "Father";
            }
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "BottomCenter", "TopCenter");
            prepareConnectInfo(sourceid, id, "TopCenter", "BottomCenter", relation);
            //genCounter++;
            break;
        case 8:
            // siblings with parents (both mom / dad)
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "TopCenter", "TopCenter");
            prepareConnectInfo(id, sourceid, "TopCenter", "TopCenter", "Siblings");
            // connect with mother
            var motherid = $('#fseindex').html();
            personChanged.push(motherid);
            genPlumConnect(id, motherid, "TopCenter", "BottomCenter");
            prepareConnectInfo(id, motherid, "TopCenter", "BottomCenter", "Mother");
            // connect with father
            var fatherid = $('#fteindex').html();
            personChanged.push(fatherid);
            genPlumConnect(id, fatherid, "TopCenter", "BottomCenter");
            prepareConnectInfo(id, fatherid, "TopCenter", "BottomCenter", "Father");
            break;
        case 9:
            // siblings with mom
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "TopCenter", "TopCenter");
            prepareConnectInfo(id, sourceid, "TopCenter", "TopCenter", "Siblings");
            // me - sibling -> selected mother
            var motherid = $('#fseindex').html();
            personChanged.push(motherid);
            genPlumConnect(id, motherid, "TopCenter", "BottomCenter");
            prepareConnectInfo(id, motherid, "TopCenter", "BottomCenter", "Mother");
            break;
        case 10:
            // siblings with dad
            personChanged.push(sourceid);
            genPlumConnect(id, sourceid, "TopCenter", "TopCenter");
            prepareConnectInfo(id, sourceid, "TopCenter", "TopCenter", "Siblings");
            // me - sibling - selected father
            var fatherid = $('#fteindex').html();
            personChanged.push(fatherid);
            genPlumConnect(id, fatherid, "TopCenter", "BottomCenter");
            prepareConnectInfo(id, fatherid, "TopCenter", "BottomCenter", "Father");
            break;
    }
    window.jsPlumb.draggable($(Div), {
        drag:function(e){
            isDragging = true;
        },
        stop: function(e){
            isDragging && $('#vcart').overscroll();
            isDragging = false;
            personChanged.push(e.target.id);
        }
    });
    $(Div).addClass(`chart-demo window new ${css} ${theme}`);
    $(Div).attr('data-name', cap);
    $(Div).attr('data-sname', sname);
    if (dUser == true) {
        if (defaultFName != "")
            $(Div).attr('data-fname', defaultFName);
        $(Div).attr('data-author', "1");
    } else {
        $(Div).attr('data-fname', cap);
    }
    $(Div).attr('data-gender', gender);
    $(Div).attr('data-isapproved', isAdmin || 0);
    $(Div).attr('data-postop', cheight);
    $(Div).attr('data-posleft', cwidth);
    $(Div).attr('data-isnew', true);
    $(Div).attr('data-isdataloaded', true);
    iDs.push({
        eid: id,
        position: cheight
    });
    personChanged.push(id);
    for(let i = 0; i < nConnects.length; i++) {
        if(nConnects[i].source === id) {
            if(nConnects[i].relation.toLowerCase() === 'child') {
                let collapseNode = $('#collapse-' + nConnects[i].dest);
                if(collapseNode.length) return;
                if($("#" + nConnects[i].dest).data('gender') === 'male'){
                    $("#" + nConnects[i].dest).append(`<span class="tooltip-app node-action node-collapse" id="${'collapse-' + nConnects[i].dest}">
                                        <i class="fa fa-minus" aria-hidden="true" />
                                        <span class="tooltiptext">Collapse</span></i></span>`);
                    $('#collapse-' + nConnects[i].dest).bind( "click", (collapsePerson)(nConnects[i].dest));
                }
            }
        }
    }
}

function activeNode(id) {
    $('#chart-demo').children('.ui-draggable').removeClass('active');
    $(id).addClass('active')
}

var count = 0;
var selectedElement = 0;
var activeElements = [];
function search() {
    count = 0;
    selectedElement = 0;
    activeElements = [];
    $('.fa-plus').trigger('click');
    let query = $('#search-box').val().toLowerCase();
    $('#chart-demo').children('.window').removeClass('active');
    $('#search-count').css({display: 'none'});
    $('#result-found').text('');
    if(query) {
        expandAllPerson();
        $('#chart-demo').children('.window').each(function (index, element) {
            let $element = $(element);
            if ($element.text().toLowerCase().includes(query)) {
              count++;
              $element.addClass('active');
              activeElements.push($element);
            }
        });
        if(count === 1){
          centerCart(0)
        } else if(count > 1){
          $('#search-count').css({display: 'block'});
          $('#result-found').text(count + ' | ' + (selectedElement + 1));
          centerCart(0)
        }
    }
}

var changeInfoSelectedIndex = 0;
function showChangeInfo() {
   if(changeInfo && changeInfo.length) {
       expandAllPerson();
       count = 0;
       selectedElement = 0;
       activeElements = [];
       if(changeInfoSelectedIndex === changeInfo.length) {
           changeInfoSelectedIndex = 0;
       }
       let selectedNode = changeInfo[changeInfoSelectedIndex];
       changeInfoSelectedIndex++;
       $('.fa-plus').trigger('click');
       $('#chart-demo').children('.window').each(function (index, element) {
           let $element = $(element);
           if ($element.data('id') === selectedNode) {
               count++;
               $element.addClass('active');
               activeElements.push($element);
           }
       });
       if(count >= 1){
           centerCart(0)
       }
   }
}

function updateChangeInfo(nodeid) {
    if(changeInfo.length) {
        let selectedNodeIndex = changeInfo.findIndex(info => info === nodeid);
        if(selectedNodeIndex >= 0) {
            changeInfo.splice(selectedNodeIndex, 1);
            changeInfoSelectedIndex = 0;
            $("#" + nodeid).removeClass('active');
            if(changeInfo.length) {
                $('#change-info-found').text(`${changeInfo.length} pending changes`);
            }
            else {
                $('#change-info-container').hide();
            }
        }
    }
}

function centerCart(index){
  var position = activeElements[index].position();
  var cart = $("#vcart");
  cart.scrollTop((position.top * currZoom) - (cart.height() / 2) + 75);
  cart.scrollLeft((position.left * currZoom) - (cart.width() / 2) + 75);
}

function moveNext(isForword){
  if(isForword){
    selectedElement = selectedElement >= count - 1 ? 0 : selectedElement + 1;
    centerCart(selectedElement)
  } else {
    selectedElement = selectedElement === 0 ? count - 1 : selectedElement - 1;
    centerCart(selectedElement)
  }
  $('#result-found').text(count + ' | ' + (selectedElement + 1));
}

function clear(){
  $('#search-box').val('');
  search();
}

function saveTree() {
    return new Promise((resolve, reject) => {
        let payload = Save(defaultUName, 0);
        $('#save-tree-loader').show().width('100vw');
        FamilyTreeService.saveFamilyTree(payload)
            .then((response) => {
                let data = response.data;
                for(let i = 0; i < data.persons.length; i++){
                    let currentNode = $("#" + data.persons[i].nodeid);
                    if(currentNode.data('isupdated')) {
                        currentNode.data('ischange', true);
                    }
                    currentNode.data('personid', data.persons[i].personId);
                    currentNode.data('isnew', false);
                    if(currentNode.data("isapproved") === 0) {
                        currentNode.data('isapproved', false);
                        currentNode.addClass('pending')
                    }
                    currentNode.data('isupd', '1');
                }
                for(let i = 0; i < personChanged.length; i++){
                    let currentNode = $("#" + personChanged[i]);
                    currentNode.data('isnew', false);
                }
                personChanged = [];
                for(let i = 0; i < nConnects.length; i++){
                    if(!nConnects[i].relationId) {
                        for(let j = 0; j < data.relations.length; j++){
                            if(data.relations[j].dest === nConnects[i].dest && data.relations[j].source === nConnects[i].source) {
                                nConnects[i].relationId = data.relations[j].relationId;
                            }
                        }
                    }
                }
                nConnects = nConnects.filter(c => !$("#" + c.sourceid).data('deleted'));
                $('#save-tree-loader').width('0').hide();
                $("#save-tree").show();
                resolve();
                setTimeout(function(){ $("#save-tree").hide(); }, 2000);
            });
    })
}

function discardTree() {
    personChanged = [];
}

function destroy() {
    $('#chart-demo').children('').remove();
}

function draw() {
    destroy();
    LoadData();
}

function setTheme(strokeStyle, hoverPaintStyle) {
    connectsConfig.strokeColor = strokeStyle;
    connectsConfig.hoverPaintStyle = hoverPaintStyle;
    window.jsPlumb.select().each(function(connection) {
        connection._jsPlumb.paintStyle.strokeStyle = strokeStyle;
        connection._jsPlumb.paintStyle.hoverPaintStyle = hoverPaintStyle;
    });

    window.jsPlumb.repaintEverything();
}

function setCurrentZoom() {
    $("#vcart").scrollTop(4663);
    $("#vcart").scrollLeft(4107);
    $("#chart-demo").css("zoom", currZoom);
    $("#chart-demo").css("-moz-transform", "Scale(" + currZoom + ")");
    $("#chart-demo").css("-moz-transform-origin", "0 0");
}

function focusBookmarkNode() {
    let person = $("#" + bookmarkNodeId);
    let position = person.position();
    let cart = $("#vcart");
    cart.scrollTop((position.top * currZoom) - (cart.height() / 2) + 75);
    cart.scrollLeft((position.left * currZoom) - (cart.width() / 2) + 75);
    person.addClass('active');
}

function zoom(flag) {
    // enable zoom on chrome or tree is in ready only mode
    // if (isChrome || readOnly) {
        var top = $("#vcart").scrollTop();
        var left = $("#vcart").scrollLeft();
        if (flag) {
            if(currZoom > 1.5) return;
            currZoom = currZoom + zout;
            $("#vcart").scrollTop(top + 225);
            $("#vcart").scrollLeft(left + 225);
        } else {
            if(currZoom < 0.5) return;
            currZoom = currZoom - zout;
            $("#vcart").scrollTop(top - 225);
            $("#vcart").scrollLeft(left - 225);
        }
        $("#chart-demo").css("zoom", currZoom);
        $("#chart-demo").css("-moz-transform", "Scale(" + currZoom + ")");
        $("#chart-demo").css("-moz-transform-origin", "0 0");
    // }
}

function unique(array) {
    return array.filter(function (value, index, self) {
        return self.indexOf(value) === index;
    });
}

function Save(uname, checktype) {

    var nodes = [];
    personChanged = unique(personChanged);
    let payload = Object.assign({}, familyTreeObj);
    for (var i = 0; i < personChanged.length; i++) {
        var nodeid = personChanged[i];
        var personId = $("#" + nodeid).data('personid');
        var isdeleted = false;
        if (typeof $("#" + nodeid).data('deleted') != 'undefined')
            isdeleted = true;
        // store position of elements
        if(!isdeleted) {
            var childPos = $('#' + nodeid).offset();
            var parentPos = $('.vcart-inner').offset();
            var childOffset = {
                top: childPos.top - parentPos.top,
                left: childPos.left - parentPos.left
            }
            var tpost = childOffset.top; //$("#" + nodeid).data('postop');
            var lpost = childOffset.left; //$("#" + nodeid).data('posleft');
            var nodeinfo = $("#" + nodeid).html();
        }
        var name = $("#" + nodeid).data('name');
        var index = name && name.indexOf('<br />');
        name = name && name.substring(0,index);
        //alert(name);
        var gender = $("#" + nodeid).data('gender');
        var photourl = '';
        if (typeof $("#" + nodeid).data('photo') != 'undefined')
            photourl = $("#" + nodeid).data('photo');
        var fname = "";
        if (typeof $("#" + nodeid).data('fname') != 'undefined')
            fname = $("#" + nodeid).data('fname');
        var sname = "";
        if (typeof $("#" + nodeid).data('sname') != 'undefined')
            sname = $("#" + nodeid).data('sname');

        var dob = "";
        var birthDay = "";
        var birthMonth = "";
        var birthYear = "";

        var deathDay = "";
        var deathMonth = "";
        var deathYear = "";

        if (typeof $("#" + nodeid).data('ddeathday') != 'undefined')
            deathDay =  $("#" + nodeid).data('ddeathday') ;
        if (typeof $("#" + nodeid).data('ddeathmon') != 'undefined')
            deathMonth = $("#" + nodeid).data('ddeathmon') ;
        if (typeof $("#" + nodeid).data('ddeathyear') != 'undefined')
            deathYear =  $("#" + nodeid).data('ddeathyear');

        if (typeof $("#" + nodeid).data('dbirthday') != 'undefined')
            birthDay =  $("#" + nodeid).data('dbirthday') ;
        if (typeof $("#" + nodeid).data('dbirthmon') != 'undefined')
            birthMonth = $("#" + nodeid).data('dbirthmon') ;
        if (typeof $("#" + nodeid).data('dbirthyr') != 'undefined')
            birthYear =  $("#" + nodeid).data('dbirthyr');


        var isliving = "";
        if (typeof $("#" + nodeid).data('isliving') != 'undefined') {
            if ($("#" + nodeid).data('isliving') == 0)
                isliving = 0;
            else
                isliving = 1;
        } else {
            isliving = 1; // default yes
        }
        var deathdate = "";
        if (isliving == "0") {
            deathdate = $("#" + nodeid).data('ddeathmon') + "/" + $("#" + nodeid).data('ddeathday') + "/" + $("#" + nodeid).data('ddeathyear');
        }
        var email = "";
        if (typeof $("#" + nodeid).data('email') != 'undefined')
            email = $("#" + nodeid).data('email');
        var website = "";
        if (typeof $("#" + nodeid).data('website') != 'undefined')
            website = $("#" + nodeid).data('website');
        var tel = "";
        if (typeof $("#" + nodeid).data('tel') != 'undefined')
            tel = $("#" + nodeid).data('tel');
        var mobile = "";
        if (typeof $("#" + nodeid).data('mobile') != 'undefined')
            mobile = $("#" + nodeid).data('mobile');
        var birthplace = "";
        if (typeof $("#" + nodeid).data('birthplace') != 'undefined')
            birthplace = $("#" + nodeid).data('birthplace');
        var deathplace = "";
        if (typeof $("#" + nodeid).data('deathplace') != 'undefined')
            deathplace = $("#" + nodeid).data('deathplace');
        var profession = "";
        if (typeof $("#" + nodeid).data('profession') != 'undefined')
            profession = $("#" + nodeid).data('profession');
        var company = "";
        if (typeof $("#" + nodeid).data('company') != 'undefined')
            company = $("#" + nodeid).data('company');
        var interests = "";
        if (typeof $("#" + nodeid).data('interests') != 'undefined')
            interests = $("#" + nodeid).data('interests');
        var bio = "";
        if (typeof $("#" + nodeid).data('bio') != 'undefined')
            bio = $("#" + nodeid).data('bio');
        // var familyid = 1;
        // //var fid = $('#fid').html();
        // if (typeof familyID != "undefined")
        //     familyid = parseInt(familyID, 10);
        // else if (typeof $("#" + nodeid).data('familyid') != 'undefined')
        //     familyid = $("#" + nodeid).data('familyid');

        var isauthor = '0';
        if (typeof $("#" + nodeid).data('author') != 'undefined')
            isauthor = '1';

        var personAddressId=0;
        var personBiographicalId=0;
        var personContactId=0;


        if (typeof $("#" + nodeid).data('personaddressid') != 'undefined')
            personAddressId=$("#" + nodeid).data('personaddressid');
        if (typeof $("#" + nodeid).data('personbiographicalid') != 'undefined')
            personBiographicalId=$("#" + nodeid).data('personbiographicalid');
        if (typeof $("#" + nodeid).data('personcontactid') != 'undefined')
            personContactId=$("#" + nodeid).data('personcontactid');

        var isApproved=0;
        var createdBy = "";
        var lastModifiedBy = "";


        if (typeof $("#" + nodeid).data('createdby') != 'undefined')
            createdBy=$("#" + nodeid).data('createdby');

        if (typeof $("#" + nodeid).data('lastmodifiedby') != 'undefined')
            lastModifiedBy=$("#" + nodeid).data('lastmodifiedby');

        if (typeof $("#" + nodeid).data('isapproved') != 'undefined')
            isApproved=$("#" + nodeid).data('isapproved');

        // Person DTO
        nodes.push({
            userId: defaultUserID,
            isApproved:isApproved,
            personId: personId,
            nodeid: nodeid,
            tpost: tpost,
            lpost: lpost,
            nodeinfo: name,
            name: name,
            gender: gender,
            photourl: photourl,
            fname: fname,
            sname: sname,
            dob: dob,
            birthDay:birthDay,
            birthMonth:birthMonth,
            birthYear:birthYear,
            isliving: isliving,
            deathdate: deathdate,
            deathDay:deathDay,
            deathMonth:deathMonth,
            deathYear:deathYear,
            email: email,
            website: website,
            tel: tel,
            mobile: mobile,
            birthplace: birthplace,
            deathplace: deathplace,
            profession: profession,
            company: company,
            interests: interests,
            bionotes: bio,
            familyTreeId: 1,
            isdeleted: isdeleted,
            username: uname,
            checktype: checktype,
            isauthor: isauthor,
            personAddressId:personAddressId,
            personBiographicalId:personBiographicalId,
            personContactId:personContactId,
            createdBy:createdBy,
            lastModifiedBy:lastModifiedBy


        });
    }
    payload.persons = nodes;
    familyID = 1;
    return saveConnects(payload, checktype);
}

function prepareConnectInfo(source, dest, sourcepos, destpos, relation, relationId,isApproved) {
    var familyid = 1;
    // if (typeof $("#" + source).data('familyid') != 'undefined')
    //     familyid = $("#" + source).data('familyid');
    nConnects.push({
        relationId: relationId,
        familyid: familyid,
        source: source,
        dest: dest,
        sourcepos: sourcepos,
        destpos: destpos,
        relation: relation,
        isApproved:isApproved
    });

}

function saveConnects(payload, checktype) {
    if (nConnects.length > 0) {
        var connects = [];

        for (var i = 0; i < nConnects.length; i++) {

            var sourceid = nConnects[i].source;
            var destid = nConnects[i].dest;
            //var id=nConnects[i].id;
            var partnerId = $("#" + sourceid).data('personid');
            var personId = $("#" + destid).data('personid');
            var relationId = nConnects[i].relationId;
            var relation = nConnects[i].relation;
            if (relation == 'Siblings') {
                var gender = $("#" + sourceid).data('gender');
                if (gender == 'male')
                    relation = "Brother";
                else
                    relation = "Sister";
            }
            var createdBy = $("#" + sourceid).data('createdby');
            var lastModifiedBy = $("#" + sourceid).data('lastmodifiedby');
            var isApproved = $("#" + sourceid).data('isapproved');


            // var sname = genFullName('#' + sourceid);
            // var dname = genFullName('#' + destid);
            // var familyid = nConnects[i].familyid;
            // var fid = 0;
            // if (typeof familyID != "undefined")
            //     familyid = familyID;

            var isdeleted = false;


            if (typeof $("#" + sourceid).data('deleted') != 'undefined' || typeof $("#" + destid).data('deleted') != 'undefined')
                isdeleted = true;

            connects.push({
                relationId: relationId,
                isApproved: isApproved,
                personId: personId,
                partnerId: partnerId,
                familyTreeId: 1,
                source: sourceid,
                dest: destid,
                sourcepos: nConnects[i].sourcepos,
                destpos: nConnects[i].destpos,
                relation: relation,
                // sname: sname,
                // dname: dname,
                isdeleted: isdeleted,
                checktype: checktype,
                createdBy:createdBy,
                lastModifiedBy:lastModifiedBy
            });
        }
        payload.relations = connects;
    }
    return payload;
}

function getPersonDetail(nodeid, id, self) {
    $('#save-tree-loader').show().width('100vw');
    Promise.all([
        FamilyTreeService.getNewFamilyTreeContacts(id),
        FamilyTreeService.getNewFamilyTreeBiographical(id),
        // FamilyTreeService.getNewFamilyTreeAddress()
    ])
        .then(function(values) {
            let contacts = values[0].data[0];
            let biographical = values[1].data[0];
            // let address = values[0].data;

            for(let i = 0; i < familyTreeObj.persons.length; i++) {
                if(familyTreeObj.persons[i].nodeid === nodeid) {
                    familyTreeObj.persons[i] = Object.assign(familyTreeObj.persons[i], contacts, biographical);
                    break;
                }
            }

            let person = $('#' + nodeid);
            person.data('isdataloaded', true);
            person.data('email', contacts.email);
            person.data('blog', contacts.blog);
            person.data('mobile', contacts.mobile);
            person.data('photosite', contacts.photosite);
            person.data('tel', contacts.tel);
            person.data('website', contacts.website);
            person.data('activities', biographical.activities);
            person.data('bio', biographical.bionotes);
            person.data('interests', biographical.interests);
            person.data('birthplace', biographical.birthplace);
            person.data('deathplace', biographical.deathplace);
            person.data('company', biographical.company);
            person.data('profession', biographical.profession);
            showDetailModal(self);
            $('#save-tree-loader').width('0').hide();
        });
}

function LoadData(id) {
    changeInfo = [];
    $('#save-tree-loader').show().width('100vw');
    $('#change-info-container').hide();
    Promise.all([
        FamilyTreeService.getFamilyTreeDetail(),
        // FamilyTreeService.getFamilyTreePersons(),
        // FamilyTreeService.getFamilyTreeRelations(),
        FamilyTreeService.getNewFamilyTreePersons(),
        FamilyTreeService.getNewFamilyTreeRelations(),
        FamilyTreeService.getFamilyTreeChanges(),
        FamilyTreeService.getUserPreference(defaultUserID)
    ])
        .then(function(values) {
        let isAnyNodeBookmarked = false;
        familyTreeObj.id = values[0].data.id;
        familyTreeObj.name = values[0].data.name;
        familyTreeObj.desc = values[0].data.desc;
        familyTreeObj.userId = values[0].data.userId;
        familyTreeObj.persons = values[1].data;
        familyTreeObj.relations = values[2].data;
        familyTreeObj.changes = values[3].data;
        familyTreeObj.preference = values[4].data;

        for(let i = 0; i < familyTreeObj.preference.length; i++) {
            if(familyTreeObj.preference[i].keyName === 'THEME') {
                theme = familyTreeObj.preference[i].value;
                $('#theme-select').val(theme);
                if(theme === "modern") {
                    connectsConfig.strokeColor = '#fff';
                    connectsConfig.hoverPaintStyle = '#000';
                    $('.vcart-inner').addClass('modern');
                }
                else if(theme === "trendy") {
                    connectsConfig.strokeColor = '#807869';
                    connectsConfig.hoverPaintStyle = '#ff0000';
                    $('.vcart-inner').addClass('trendy');
                }
                else {
                    connectsConfig.strokeColor = '#005b0f';
                    connectsConfig.hoverPaintStyle = '#ff0000';
                }
            }
            else if(familyTreeObj.preference[i].keyName === 'TEMPLATE') {
                $('#footer-select').val(familyTreeObj.preference[i].value);
            }
        }

        for (let i = 0; i < familyTreeObj.persons.length; i++) {
            if(familyTreeObj.persons[i].isApproved) {
                for (let k = 0; k < familyTreeObj.changes.length; k++) {
                    if(familyTreeObj.changes[k].nodeid === familyTreeObj.persons[i].nodeid
                        && (familyTreeObj.changes[k].userId === defaultUserID || isAdmin) ) {
                        changeInfo.push(familyTreeObj.persons[i].nodeid);
                        familyTreeObj.persons[i].isChange = true;
                        break;
                    }
                }
            }
            if(!familyTreeObj.persons[i].isApproved) {
                changeInfo.push(familyTreeObj.persons[i].nodeid);
            }
            let nodeid = familyTreeObj.persons[i].nodeid;
            getNode(familyTreeObj.persons[i]);
            if(familyTreeObj.relations.filter((rel) => rel.dest === nodeid && rel.relation.toLowerCase() == 'child').length) {
                if($("#" + nodeid).data('gender') === 'male'){
                    $("#" + nodeid).append(`<span class="tooltip-app node-action node-collapse" id="${'collapse-' + nodeid}">
                                        <i class="fa fa-minus" aria-hidden="true" />
                                        <span class="tooltiptext">Collapse</span></i></span>`);
                    $( '#collapse-' + nodeid ).bind( "click", (collapsePerson)(nodeid));
                }
            }

            if(bookmarkNodeId === familyTreeObj.persons[i].nodeid) {
                isAnyNodeBookmarked = true;
            }
        }
        setTimeout(() => {
            for (let i = 0; i < familyTreeObj.relations.length; i++) {
                genConnects(familyTreeObj.relations[i]);
            }
            $('#save-tree-loader').width('0').hide();
            if(changeInfo.length) {
                $('#change-info-container').show();
                $('#change-info-found').text(`${changeInfo.length} pending changes`);
            }
            else $('#change-info-container').hide();
            setCurrentZoom();
            isAnyNodeBookmarked && focusBookmarkNode();
        });
    });
}

function genConnects(obj) {
    genPlumConnect(obj.source, obj.dest, obj.sourcepos, obj.destpos);
    prepareConnectInfo(obj.source, obj.dest, obj.sourcepos, obj.destpos, obj.relation, obj.relationId,obj.isApproved);
    switch (obj.relation) {
        case "Child":
            genCounter++;
            break;
        case "Father":
            genCounter++;
    }
}

function approveAllChanges(e) {
    let nodeid = $('#findex').text();
    PersonService.approveOrRejectAllChanges(nodeid, 'accept')
        .then((response) => {
            updateChangeInfo(nodeid);
            let data = response.data;
            let person = $("#" + nodeid);
            person.data('ischange', false);
            let { nodename, style } = createNodeStyle(false, data, nodeid);
            let css = trim(data.personId) === 1 ? data.gender + " author" : data.gender;
            person.html(nodename).removeAttr('style').css(style).removeClass('pending male female author').addClass(css);
            bindCollapsePersonEvent(nodeid);
            $('#change-in-info').modal('hide');
            person.data('ischange', false);
            person.data('name', nodename);
            person.data('fname', data.fname);
            person.data('sname', data.sname);
            person.data('gender', data.gender);


            if (trim(data.photourl) !== "")  person.data('photo', data.photourl);

            person.data('dbirthmon', data.birthMonth);
            person.data('dbirthday', data.birthDay);
            person.data('dbirthyr', data.birthYear);

            person.data('isliving', data.isliving);
            if (data.isliving == 0)
            {
                person.data('ddeathmon', data.deathMonth);
                person.data('ddeathday', data.deathDay);
                person.data('ddeathyear', data.deathYear);

            }
            if (trim(data.email) !== "") person.data('email', data.email);
            if (data.tel !== "") person.data('tel', data.tel);
            if (trim(data.website) !== "") person.data('website', data.website);
            if (trim(data.mobile) !== "") person.data('mobile', data.mobile);
            if (trim(data.birthplace) !== "") person.data('birthplace', data.birthplace);
            if (trim(data.deathplace) !== "") person.data('deathplace', data.deathplace);
            if (trim(data.profession) !== "") person.data('profession', data.profession);
            if (trim(data.company) !== "") person.data('company', data.company);
            if (trim(data.interests) !== "") person.data('interests', data.interests);
            if (trim(data.bio) !== "") person.data('bio', data.bionotes);

            person.data('createdby', data.createdBy);
            person.data('lastmodifiedby', data.lastModifiedBy);
            person.data('isapproved', data.isApproved);
            person.data('ischange', data.isChange);
        });
}

function rejectAllChanges(e) {
    let nodeid = $('#findex').text();
    PersonService.approveOrRejectAllChanges(nodeid, 'reject')
        .then((response) => {
            updateChangeInfo(nodeid);
            let person = $("#" + nodeid);
            person.data('ischange', false);
            for(let i = 0; i < familyTreeObj.changes.length; i++) {
                if(familyTreeObj.changes[i].nodeid == nodeid &&
                    familyTreeObj.changes[i].propertyName.toLowerCase() == "photo") {
                    person.data('newphoto', familyTreeObj.changes[i].oldValue);
                    person.data('photo', familyTreeObj.changes[i].oldValue);
                    personChanged.push(nodeid);
                    break;
                }
            }
            let { nodename, style } = createNodeStyle(true, person, nodeid);
            person.html(nodename).removeAttr('style').css(style).removeClass('pending');
            bindCollapsePersonEvent(nodeid);
            $('#change-in-info').modal('hide');
        });
}

function approveSingleChange(id) {
    let nodeid = $('#findex').text();
    PersonService.approveOrRejectSingleChange(nodeid, 'accept', id)
        .then((response) => {
            let data = response.data;
            $("#info-change-" + id).remove();
            let person = $("#" + nodeid);
            if(!$('#change-info-tbody tr').length) {
                person.data('ischange', false);
            }
            let { nodename, style } = createNodeStyle(false, data, nodeid);
            let css = trim(data.personId) === 1 ? data.gender + " author" : data.gender;
            person.html(nodename).removeAttr('style').css(style).removeClass('male female author').addClass(css);
            bindCollapsePersonEvent(nodeid);
            bindApproveEvents(nodeid);
            familyTreeObj.changes = familyTreeObj.changes.filter(change => change.id !== id);
            person.data('ischange', false);
            person.data('name', nodename);
            person.data('fname', data.fname);
            person.data('sname', data.sname);
            person.data('gender', data.gender);


            if (trim(data.photourl) !== "")  person.data('photo', data.photourl);

            person.data('dbirthmon', data.birthMonth);
            person.data('dbirthday', data.birthDay);
            person.data('dbirthyr', data.birthYear);

            person.data('isliving', data.isliving);
            if (data.isliving == 0)
            {
                person.data('ddeathmon', data.deathMonth);
                person.data('ddeathday', data.deathDay);
                person.data('ddeathyear', data.deathYear);

            }
            if (trim(data.email) !== "") person.data('email', data.email);
            if (data.tel !== "") person.data('tel', data.tel);
            if (trim(data.website) !== "") person.data('website', data.website);
            if (trim(data.mobile) !== "") person.data('mobile', data.mobile);
            if (trim(data.birthplace) !== "") person.data('birthplace', data.birthplace);
            if (trim(data.deathplace) !== "") person.data('deathplace', data.deathplace);
            if (trim(data.profession) !== "") person.data('profession', data.profession);
            if (trim(data.company) !== "") person.data('company', data.company);
            if (trim(data.interests) !== "") person.data('interests', data.interests);
            if (trim(data.bio) !== "") person.data('bio', data.bionotes);

            person.data('createdby', data.createdBy);
            person.data('lastmodifiedby', data.lastModifiedBy);
            person.data('isapproved', data.isApproved);
            person.data('ischange', data.isChange);
            $("#single-approve").show();
            setTimeout(function(){ $("#single-approve").hide(); }, 2000);
            if(!$('#change-info-tbody tr').length) {
                $('#change-in-info').modal('hide');
                updateChangeInfo(nodeid);
            }
        });
}

function rejectSingleChange(id, propertyName, oldValue) {
    let nodeid = $('#findex').text();
    PersonService.approveOrRejectSingleChange(nodeid, 'reject', id)
        .then((response) => {
            $("#info-change-" + id).remove();
            let person = $("#" + nodeid);
            if(!$('#change-info-tbody tr').length) {
                person.data('ischange', false);
            }
            if(propertyName == "photo") {
                person.data('newphoto', oldValue);
                person.data('photo', oldValue);
                personChanged.push(nodeid);
            }
            let { nodename, style } = createNodeStyle(true, person, nodeid);
            person.html(nodename).removeAttr('style').css(style);
            bindCollapsePersonEvent(nodeid);
            bindApproveEvents(nodeid);
            familyTreeObj.changes = familyTreeObj.changes.filter(change => change.id !== id);
            $("#single-reject").show();
            setTimeout(function(){ $("#single-reject").hide(); }, 2000);
            if(!$('#change-info-tbody tr').length) {
                $('#change-in-info').modal('hide');
                updateChangeInfo(nodeid);
            }
        });
}

function infoPerson(nodeid) {
    return function(e) {
        e.stopPropagation();
        let body = '';
        for(let i = 0; i < familyTreeObj.changes.length; i++){
            if(familyTreeObj.changes[i].nodeid === nodeid) {
                let id = familyTreeObj.changes[i].id;
                let property = familyTreeObj.changes[i].propertyName.toLowerCase().replace(/_/g, " ");
                let oldValue = familyTreeObj.changes[i].oldValue;
                body += `<tr id="info-change-${familyTreeObj.changes[i].id}">
                            <td>${formatDate(familyTreeObj.changes[i].createdDate)}</td>
                            <td>${familyTreeObj.changes[i].userName}</td>
                            <td class="text-capitalize">${property}</td>
                            <td>${familyTreeObj.changes[i].oldValue}</td>
                            <td>${familyTreeObj.changes[i].newValue}</td>
                            <td><button class="btn btn-xs btn-danger btn-reject" id="reject-single-change-${familyTreeObj.changes[i].id}">Reject</button></td>
                            <td><button class="btn btn-xs btn-success btn-ok" id="approve-single-change-${familyTreeObj.changes[i].id}">Approve</button></td>
                         </tr>`;
                $('#change-in-info').on({
                    click: (() => rejectSingleChange(id, property, oldValue))
                }, `#reject-single-change-${familyTreeObj.changes[i].id}`);
                $('#change-in-info').on({
                    click: (() => approveSingleChange(id))
                }, `#approve-single-change-${familyTreeObj.changes[i].id}`);
            }
        }
        $('#change-info-tbody').html(body);
        $('#findex').html(nodeid);
        $('#change-in-info').modal('show');
    }
}

function approvePersonAndChild(nodeid) {
    let allRelatedNodes =  iDs.filter((item) => item.eid.includes(nodeid + '-'));

    if(allRelatedNodes.length) {
        let parentId = isParent(nodeid);
        if(parentId) personChanged.push(parentId);
        allRelatedNodes.push({eid: nodeid});
        for(let i = 0; i < allRelatedNodes.length ; i++) {
            let person = $("#" + allRelatedNodes[i].eid);
            person.data('isapproved', true);
            personChanged.push(allRelatedNodes[i].eid);
            let { nodename, style } = createNodeStyle(true, person, allRelatedNodes[i].eid);
            person.html(nodename).removeAttr('style').css(style).removeClass('pending');
            bindCollapsePersonEvent(nodeid);
            updateChangeInfo(allRelatedNodes[i].eid);
        }
        $("#approve-tree").show();
        setTimeout(function(){ $("#approve-tree").hide(); }, 2000);
        $('#confirm-approve').modal('hide');
    }
}

function approveSinglePerson(nodeid) {
    let parentId = isParent(nodeid);
    if(parentId) personChanged.push(parentId);
    let person = $("#" + nodeid);
    person.data('isapproved', true);
    personChanged.push(nodeid);
    let { nodename, style } = createNodeStyle(true, person, nodeid);
    person.html(nodename).removeAttr('style').css(style).removeClass('pending');
    bindCollapsePersonEvent(nodeid);
    updateChangeInfo(nodeid);
    $('#confirm-approve').modal('hide');
}

function approvePerson(nodeid) {
    return function(e) {
        e.stopPropagation();
        let allRelatedNodes =  iDs.filter((item) => item.eid.includes(nodeid + '-'));

        if(allRelatedNodes.length) {
            $('#findex').html(nodeid);
            $('#confirm-approve').modal('show');
        }
        else approveSinglePerson(nodeid)
    }
}

function rejectPerson(nodeid) {
    return function(e) {
        e.stopPropagation();
        $('#findex').html(nodeid);
        $('#confirm-reject').modal('show');
    }
}

function expandAllPerson() {
    $('#save-tree-loader').show().width('100vw');
    iDs.forEach((item) => {
        let collapsibleNode = $('#' + item.eid);
        collapsibleNode.removeClass('collapse');
        $('#collapse-' + item.eid + ' i').removeClass('fa-plus').addClass('fa-minus');
        setTimeout(() => {
            window.jsPlumb.show(item.eid);
        })
    })
    setTimeout(() => {
        $('#save-tree-loader').width('0').hide();
    })
}

function collapsePerson(nodeid) {
    return function(e) {
        e.preventDefault();
        e.stopPropagation();
        $('#save-tree-loader').show().width('100vw');
        let collapse = true;
        let person = $('#' + nodeid);
        if(person.hasClass('is-collapse')) {
            person.removeClass('is-collapse');
            collapse = false;
            $( '#collapse-' + nodeid + ' i').removeClass('fa-plus').addClass('fa-minus');
        }
        else {
            person.addClass('is-collapse');
            $( '#collapse-' + nodeid + ' i').removeClass('fa-minus').addClass('fa-plus');
        }
        iDs.forEach((item) => {
            if (item.eid.includes(nodeid + '-')) {
                let isChild = true;
                let isParentNode = item.eid.slice(nodeid.length + 1);
                if (isParentNode.split('-').length === 1) {
                    for (let j = 0; j < nConnects.length; j++) {
                        if (nConnects[j].source === item.eid) {
                            isChild = nConnects[j].relation.toLowerCase() === "child";
                            break;
                        }
                    }
                }
                if (isChild) {
                    let collapsibleNode = $('#' + item.eid);
                    if (collapse) {
                        if (!collapsibleNode.hasClass('collapse')) {
                            collapsibleNode.addClass('collapse');
                            $('#collapse-' + item.eid + ' i').removeClass('fa-minus').addClass('fa-plus');
                            window.jsPlumb.hide(item.eid);
                        }
                    }
                    else {
                        collapsibleNode.removeClass('collapse');
                        $('#collapse-' + item.eid + ' i').removeClass('fa-plus').addClass('fa-minus');
                        setTimeout(() => {
                            window.jsPlumb.show(item.eid);
                        })
                    }
                }
            }
        })
        setTimeout(() => {
            $('#save-tree-loader').width('0').hide();
        })
    }
}

function bindApproveEvents(nodeid) {
    bindCollapsePersonEvent(nodeid);
    $( '#info-' + nodeid ).bind( "click", (infoPerson)(nodeid));
    $( '#approve-' + nodeid ).bind( "click", (approvePerson)(nodeid));
    $( '#reject-' + nodeid ).bind( "click", (rejectPerson)(nodeid));
}

function bindCollapsePersonEvent(nodeid) {
    if($( '#collapse-' + nodeid).length) {
        $( '#collapse-' + nodeid).bind( "click", (collapsePerson)(nodeid));
    }
}

function getDateOfNode(isLiving, birthYear, deathYear) {
    let dateOfNode = birthYear;
    if(isLiving) {
        if(birthYear) dateOfNode += '-present';
    }
    else {
        if(birthYear && deathYear) dateOfNode += '-';
        dateOfNode += deathYear;
    }
    return dateOfNode;
}

function createNodeStyle(themeChange, person, nodeid) {

    let photourl = themeChange ? person.data('photo') : person.photourl;
    let gender = themeChange ? person.data('gender') : person.gender;
    let isApproved = themeChange ? person.data('isapproved') : person.isApproved;
    let isChange = themeChange ? person.data('ischange') : person.isChange;
    let isUpdated = themeChange ? person.data('isupdated') : person.isUpdated;
    let nodename = '';
    let collapseNode = $('#collapse-' + nodeid);

    nodename += isAdmin && !isApproved ?
        `<span class="tooltip-app node-action approve"><i class="fa fa-check" id="${'approve-' + nodeid}" aria-hidden="true" /><span class="tooltiptext">Approve</span></i></span>
         <span class="tooltip-app node-action reject"><i class="fa fa-close" id="${'reject-' + nodeid}" aria-hidden="true" /><span class="tooltiptext">Reject</span></i></span>` : '';
    nodename += isAdmin && isChange ?
        `<span class="tooltip-app node-action info"><i class="fa fa-edit" id="${'info-' + nodeid}" aria-hidden="true"><span class="tooltiptext">Change In Info</span></i></span>` : '';

    if(collapseNode.html()) {
        nodename += collapseNode.wrap('<p/>').parent().html();
        collapseNode.unwrap();
    }
    nodename += '<span class="tooltip-node"><span class="nodetext">Double click to edit information</span></i>';
    let key = $('#footer-select').val();
    let selectedKey = themeChange ? person.data(key) : person[key];
    let fname = themeChange ? escapeHtml(person.data('fname')) : escapeHtml(person.fname);
    let sname = themeChange ? escapeHtml(person.data('sname')) : escapeHtml(person.sname);
    let isLiving = themeChange ? escapeHtml(person.data('isliving')) : person.isliving;
    let birthYear = themeChange ? escapeHtml(person.data('dbirthyr')) : escapeHtml(person.birthYear);
    let deathYear = themeChange ? escapeHtml(person.data('ddeathyear')) : escapeHtml(person.deathYear);
    let style = {
        'min-height': conHeight,
        'width': conWidth,
        'top': themeChange ? person.css('top') : person.tpost + 'px',
        'left': themeChange ? person.css('left') : person.lpost + 'px',
        'position': 'absolute'
    };
    if(theme === "modern"){
        style['border-radius'] = '2px';
        style['border'] = 'none';
        style['padding'] = 0;
        let photo =(photourl)? photourl : gender === 'male' ? `${MaleModern}` : `${FemaleModern}`;
        nodename = nodename + `<img id="imgPhoto" src="${photo}" class="modern" style="width: ${pWidth + (isApproved && !isChange ? 15 : 10) + 'px'}; height: ${pHeight + 10 + 'px'}; margin-top: ${(isApproved && !isChange ? 0 : 1) + 'px'}" />`;
    }
    else if(theme === "trendy"){
        style['border-radius'] = '2px';
        style['line-height'] = '13px';
        let photo =(photourl)? photourl : gender === 'male' ? `${MaleTrendy}` : `${FemaleTrendy}`;
        nodename = nodename + '<img id="imgPhoto" src="' + photo + '" class="modern" style="width:' + (pWidth + 5) + 'px; height:' + (pHeight + 5) + 'px;margin-bottom: 15px;" />';
    }
    if(key && key !== 'full name') nodename += `<span style="font-weight: bold">${selectedKey}</span>`;
    else {
        nodename += `<span style="font-weight: bold; word-break: break-all">${fname && fname.length < 35 ? fname : fname && fname.substring(0,35)}</span>`;
        if(sname) nodename += theme === "trendy" ? `<br /><span style="word-break: break-all">${sname}</span>` : `<br /><span style="font-weight: bold; word-break: break-all">${sname}</span>`;
    }
    nodename += `<br/><span>${getDateOfNode(isLiving, birthYear, deathYear)}</span>`;
    if(theme === "classic"){
        let photo = (photourl) ? photourl : defaultThumbUrl;
        nodename += '<img src="' + photo + '" class="img-rounded" style="width:' + pWidth + 'px; height:' + pHeight + 'px;"/>';
    }

    nodename += '</span>';
    return {
        nodename, style
    }
}

function changeFilter() {
    for(let i = 0; i < familyTreeObj.preference.length; i++) {
        if(familyTreeObj.preference[i].keyName === 'TEMPLATE') {
            familyTreeObj.preference[i].value = $('#footer-select').val();
            break;
        }
    }
    for (let i = 0; i < iDs.length; i++) {
        if(iDs[i].isDelete != true) {
            let nodeid = iDs[i].eid;
            let person = $("#" + nodeid);
            let isApproved = person.data('isapproved');
            let createdBy = person.data('createdby');
            if(isAdmin || isApproved || createdBy === defaultUName) {
                let { nodename, style } = createNodeStyle(true, person, nodeid);
                person.html(nodename).removeAttr('style').css(style);
            }
            bindApproveEvents(iDs[i].eid);
        }
    }
    window.jsPlumb.repaintEverything();
}

function changeTheme() {
    theme = $('#theme-select').val();
    $('#change-theme-loader p').text(`Applying theme ${theme}, Please wait...`);
    $('#change-theme-loader').show().width('100vw');
    setTimeout(function() {
        for(let i = 0; i < familyTreeObj.preference.length; i++) {
            if(familyTreeObj.preference[i].keyName === 'THEME') {
                familyTreeObj.preference[i].value = theme;
                break;
            }
        }
        for (let i = 0; i < iDs.length; i++) {
            if(iDs[i].isDelete != true) {
                let nodeid = iDs[i].eid;
                let person = $("#" + nodeid);
                let isNew = person.data('isnew');
                let isApproved = person.data('isapproved');
                let createdBy = person.data('createdby');
                if(isAdmin || isApproved || isNew || createdBy === defaultUName) {
                    let { nodename, style } = createNodeStyle(true, person, nodeid);
                    person.html(nodename).removeAttr('style').css(style).removeClass('trendy modern');
                    if(theme === "modern") {
                        person.addClass('modern');
                    }
                    else if(theme === "trendy") {
                        person.addClass('trendy');
                    }
                }
                bindApproveEvents(iDs[i].eid);
            }
        }
        $('.vcart-inner').removeClass('trendy modern');
        if(theme === "modern") {
            setTheme('#fff', '#000');
            $('.vcart-inner').addClass('modern');
        }
        else if(theme === "trendy") {
            setTheme('#807869', '#ff0000');
            $('.vcart-inner').addClass('trendy');
        }
        else {
            setTheme('#005b0f', '#ff0000');
        }
        $('#change-theme-loader').width('0').hide();
    });
}

function getNode(obj) {
    let cwidth = obj.lpost;
    let cheight = obj.tpost;
    if(isAdmin || obj.isApproved || obj.createdBy === defaultUName) {
        let css = trim(obj.personId) === 1 ? obj.gender + " author" : obj.gender;
        let pending = obj.isApproved && !obj.isChange ? '' : 'pending';
        let { nodename, style } = createNodeStyle(false, obj, obj.nodeid);
        var Div = $('<div>', {
            id: obj.nodeid
        }, {
            class: 'window'
        }).html(nodename).css(style).attr("data-id", obj.nodeid).appendTo('#chart-demo');
        isAdmin && window.jsPlumb.draggable($(Div), {
            drag:function(e){
                isDragging = true;
            },
            stop: function(e){
                isDragging && $('#vcart').overscroll();
                isDragging = false;
                personChanged.push(e.target.id);
            }
        });
        $(Div).addClass(`chart-demo window ${css} ${theme} ${pending}`);
        $(Div).attr('data-familyid', obj.familyTreeId);
        $(Div).attr('data-personid', obj.id);

        $(Div).attr('data-personaddressid', obj.personAddressId);
        $(Div).attr('data-personbiographicalid', obj.personBiographicalId);
        $(Div).attr('data-personcontactid', obj.personContactId);

        $(Div).attr('data-name', nodename);
        $(Div).attr('data-fname', obj.fname);
        $(Div).attr('data-sname', obj.sname);
        $(Div).attr('data-gender', obj.gender);
        $(Div).attr('data-postop', cheight);
        $(Div).attr('data-posleft', cwidth);
        $(Div).attr('data-isdataloaded', false);


        if (trim(obj.photourl) != "")
            $(Div).attr('data-photo', obj.photourl);

        $(Div).attr('data-dbirthmon', obj.birthMonth);
        $(Div).attr('data-dbirthday', obj.birthDay);
        $(Div).attr('data-dbirthyr', obj.birthYear);

        $(Div).attr('data-isliving', obj.isliving);
        if (obj.isliving == 0) // dead
        {
            $('#modaledeath').show();
            $(Div).attr('data-ddeathmon', obj.deathMonth);
            $(Div).attr('data-ddeathday', obj.deathDay);
            $(Div).attr('data-ddeathyear', obj.deathYear);

        }else{
            $('#modaledeath').hide();
        }
        // if (trim(obj.email) != "")
        //     $(Div).attr('data-email', obj.email);
        // if (trim(obj.website) != "")
        //     $(Div).attr('data-website', obj.website);
        // if (obj.tel != "")
        //     $(Div).attr('data-tel', obj.tel);
        // if (trim(obj.mobile) != "")
        //     $(Div).attr('data-mobile', obj.mobile);
        // if (trim(obj.birthplace) != "")
        //     $(Div).attr('data-birthplace', obj.birthplace);
        // if (trim(obj.deathplace) != "")
        //     $(Div).attr('data-deathplace', obj.deathplace);
        // if (trim(obj.profession) != "")
        //     $(Div).attr('data-profession', obj.profession);
        // if (trim(obj.company) != "")
        //     $(Div).attr('data-company', obj.company);
        // if (trim(obj.interests) != "")
        //     $(Div).attr('data-interests', obj.interests);
        // if (trim(obj.bio) != "")
        //     $(Div).attr('data-bio', obj.bionotes);
        // mark selected node to be shown in display view when clicked
        $(Div).attr('data-isupd', '1');

        $(Div).attr('data-createdby', obj.createdBy);
        $(Div).attr('data-lastmodifiedby', obj.lastModifiedBy);
        $(Div).attr('data-isapproved', obj.isApproved);
        $(Div).attr('data-ischange', obj.isChange);
        bindApproveEvents(obj.nodeid);
    }

    //alert('createdby...'+obj.createdBy + '.......lastmodifiedby....'+obj.lastModifiedBy);
    // register element id for saving trees
    iDs.push({
        eid: obj.nodeid,
        position: cheight,
        isDelete: false
    });
}

function prepareParentOptions() {
    $('#epartner').hide();
    $('#einfo').hide();
    $('#esubling').show();
    $('#inviteLink').hide();
    // add dyamic options
    $('#cpartners').html('');
    $('#cpartners').prepend('<li><a class="acancel" href="#">Cancel</a></li>');
    $('#cpartners').prepend("<li><a id=\"aparent02\" href=\"#\">Add Father</a></li>");
    //$('#cpartners').prepend("<li><a id=\"aparent01\" href=\"#\">Add Mother</a></li>");
    // $('#cpartners').prepend("<li><a id=\"aparent\" href=\"#\">Add Parents (Mother & Father)</a></li>");
}

function prepareSiblingOptions() {
    $('#epartner').hide();
    $('#einfo').hide();
    $('#esubling').show();
    // add dyamic options
    $('#cpartners').html('');
    $('#cpartners').prepend('<li><a class="acancel" href="#">Cancel</a></li>');
    // check whether parent exist
    var nodeid = $('#findex').html();
    var mothernodeid = nodeid + "-5f";
    var fathernodeid = nodeid + "-5m";
    // add relationship with other parents
    var x = 10;
    while (x > 0) {
        if ($('#' + mothernodeid + '' + x).length > 0) {
            var mid = mothernodeid + '' + x;
            $('#cpartners').prepend('<li><a class="dsublings" href="#" data-mid="' + mid + '">Add Brother or Sister with (' + genFullName('#' + mid) + ')</a></li>');
        }
        if ($('#' + fathernodeid + '' + x).length > 0) {
            var mid = fathernodeid + '' + x;
            $('#cpartners').prepend('<li><a class="dsublings" href="#" data-fid="' + mid + '">Add Brother or Sister with (' + genFullName('#' + mid) + ')</a></li>');
        }
        x = x - 1;
    }
    // add relationship with both mother and father
    //if ($('#' + mothernodeid).length > 0 && $('#' + fathernodeid).length > 0)
    //	$('#cpartners').prepend('<li><a id="asublings01" href="#" data-mid="' + mothernodeid + '" data-fid="' + fathernodeid + '">Add Brother or Sister with Parents (' + genFullName('#' + fathernodeid) + ' &amp; ' + genFullName('#' + mothernodeid) + ')</a></li>');
    $('#cpartners').prepend("<li><a id=\"asublings\" href=\"#\">Add Brother or Sister</a></li>");
}

function prepareChildOptions() {
    $('#epartner').hide();
    $('#einfo').hide();
    $('#esubling').show();
    var nodeid = $('#findex').html();
    var partnerid = nodeid + '-2'; // 2: partner, 3: ex-partner
    var expartnerid = nodeid + '-3';
    var gencap = "";
    if ($('#' + nodeid).data("gender") == 'male') {
        gencap = "Mother";
        partnerid = partnerid + "f";
        expartnerid = expartnerid + "f";
    } else {
        gencap = "Father";
        partnerid = partnerid + "m";
        expartnerid = expartnerid + "m";
    }
    // add dyamic options
    $('#cpartners').html('');
    $('#cpartners').prepend('<li><a class="acancel" href="#">Cancel</a></li>');
    // add relationship with other partner / ex-partner
    if(addMultipleSpouseChild) {
        var x = 10;
        while (x > 0) {
            if ($('#' + partnerid + '' + x).length > 0) {
                var mid = partnerid + '' + x;
                $('#cpartners').prepend('<li><a class="dpartner" href="#" data-mid="' + mid + '">Add Child with Partner (' + genFullName('#' + mid) + ')</a></li>');
            }
            /*if ($('#' + expartnerid + '' + x).length > 0) {
             var mid = expartnerid + '' + x;
             $('#cpartners').prepend('<li><a class="dexpartner" href="#" data-mid="' + mid + '">Add Child with Ex Partner (' + genFullName('#' + mid) + ')</a></li>');
             }*/
            x = x - 1;
        }
    }
    // normal partner
    if ($('#' + partnerid).length > 0)
        if(addMultipleSpouseChild) return $('#cpartners').prepend('<li><a class="dpartner" href="#" data-mid="' + partnerid + '">Add Child with Partner (' + genFullName('#' + partnerid) + ')</a></li>');
        else return $('#cpartners').prepend('<li><a class="dpartner" href="#" data-mid="' + partnerid + '">Add child</a></li>');
    // add normal ex partner
    /*if ($('#' + expartnerid).length > 0)
     $('#cpartners').prepend('<li><a class="dexpartner" href="#" data-mid="' + expartnerid + '">Add Child with Ex Partner (' + genFullName('#' + expartnerid) + ')</a></li>');

     $('#cpartners').prepend("<li><a id=\"achildnfthr\" data-gender=\"" + gencap + "\" href=\"#\">Add child with new " + gencap + "</a></li>");*/
    $('#cpartners').prepend("<li><a id=\"achildnoftr\" href=\"#\">Add child</a></li>");
}

export {
    loadTree, search, showChangeInfo, saveTree, discardTree, draw, zoom, changeTheme, changeFilter, moveNext, clear, rpanels, personChanged
}

