
var path = require('path');
var express = require('express')
var fs = require('fs');
var https = require('https');
var app = express();
var cors=require('cors');
//setting middleware
app.use(express.static(__dirname + '/src')); //Serves resources from public folder
app.use(cors());
app.get('*', function(req, res) {
    res.sendFile(path.join(__dirname + '/src/index.html'));
});
var key= fs.readFileSync(__dirname +'/cert/private.key');
var cert= fs.readFileSync(__dirname +'/cert/497ced19063d0989.crt');
var ca = fs.readFileSync(__dirname +'/cert/gd_bundle-g2-g1.crt' );

console.log('key...'+key);
console.log('cert....'+cert);
console.log('ca...'+ca);

var options = {
    key: key,
    cert: cert,
    ca: ca
};
https.createServer(options, app)
    .listen(443, function () {
        console.log('Example app listening on port 443! Go to https://localhost:443/')
    });

// Redirect from http port 80 to https
var http = require('http');
http.createServer(function (req, res) {
    res.writeHead(301, { "Location": "https://" + req.headers['host'] + req.url });
    res.end();
}).listen(80);
