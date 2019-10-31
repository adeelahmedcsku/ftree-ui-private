import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { Carousel } from 'react-bootstrap';
import './home.css';
import Img1 from '../../images/img1.jpg';
import Img2 from '../../images/img2.jpg';
import Img3 from '../../images/img3.jpg';
import Img4 from '../../images/img4.jpg';

class Home extends Component {
    constructor(props, context) {
        super(props, context);
        this.state = {};
        this.handleSelect = this.handleSelect.bind(this);
    }

    componentDidMount(){ this.setState({activeIndex:0}) }

    handleSelect(selectedIndex, e) {
        this.setState({
            index: selectedIndex,
            direction: e.direction
        });
    }

    render() {
        const { index, direction } = this.state;

        return (
            <div>
                <header id="header">
                    <div className="container-fluid">
                        <div id="logo" className="pull-left">
                            <h1><a href="" className="scrollto">Mohammady and Dadabhoy family</a></h1>
                        </div>
                    </div>
                </header>
                <section id="intro">
                    <div className="intro-container">
                        <div id="caption">
                            <h2>Mohammady and Dadabhoy family Tree</h2>
                            <p>All my relatives are welcomed to join me to develop our family tree</p>
                            <Link to={{ pathname: '/signin' }} className="btn-get-started scrollto">Sign In</Link>
                            <Link to={{ pathname: '/signup' }} className="btn-get-started scrollto">Sign Up</Link>
                        </div>
                        <Carousel
                            onSelect={this.handleSelect}
                            interval={2000}
                            pauseOnHover={false}>
                            <Carousel.Item>
                                <img className="imagess" alt="900x500" src={Img1} />
                            </Carousel.Item>
                            <Carousel.Item>
                                <img className="imagess" width={900} height={500} alt="900x500" src={Img2} />
                            </Carousel.Item>
                            <Carousel.Item>
                                <img className="imagess" width={900} height={500} alt="900x500" src={Img3} />
                            </Carousel.Item>
                            <Carousel.Item>
                                <img className="imagess" width={900} height={500} alt="900x500" src={Img4} />
                            </Carousel.Item>
                        </Carousel>
                    </div>
                </section>

            </div>
        );
    }
}

export default Home;