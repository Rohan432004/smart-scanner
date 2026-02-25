const QRCode = require('qrcode');

QRCode.toFile(
    'qr.png',
    'exp://pdseufw-anonymous-8081.exp.direct',
    { width: 400, margin: 2, color: { dark: '#000000', light: '#ffffff' } },
    function (err) {
        if (err) { console.error(err); process.exit(1); }
        else { console.log('done'); }
    }
);
