import Cookies from "universal-cookie";
import {USER} from "./Constant";
import Crypto from "./Crypto";

const cookies = new Cookies();

export function getUserProfile() {
    let user = {};
    if(cookies.get(USER)) {
        // var decrypted = Crypto.AES.decrypt(user, SECRETPHRASE).toString(Crypto.enc.Utf8);
        // if(decrypted) {
        //     user = JSON.parse(decrypted);
        // }
    }
    return user;
}

export function formatDate(date) {
    var newDate = new Date(date);
    var dd = newDate.getDate();
    var mm = newDate.getMonth()+1; //January is 0!

    var yyyy = newDate.getFullYear();
    if(dd<10){
        dd='0'+dd;
    }
    if(mm<10){
        mm='0'+mm;
    }
    return dd+'/'+mm+'/'+yyyy;
}