import React, {Component} from 'react';
import { ToastContainer, toast } from 'react-toastify';




class Toast extends Component {
    constructor(props) {
        super(props);
        this.state = {};
        this.config = {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true

        }
    }

    showToast(type, msg) {
        if(type === "success") {
            toast.success("✔  "+msg, this.config);
            return;
        }
        toast.error("✘  "+ msg, this.config);
    }

    render() {
        return (
            <ToastContainer
                position="top-center"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnVisibilityChange
                draggable
                pauseOnHover
            />
        )
    }
}

export default Toast;