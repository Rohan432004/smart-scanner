const http = require('http');
http.get('http://localhost:8081/json', function (r) {
    var d = '';
    r.on('data', function (c) { d += c; });
    r.on('end', function () { console.log(d); });
}).on('error', function (e) { console.log('err:' + e.message); });
