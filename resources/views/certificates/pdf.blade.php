<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <style>
        @page { size: A4 landscape; margin: 12px; }
        * { box-sizing: border-box; }
        body { margin: 0; color: #173c49; font-family: DejaVu Sans, sans-serif; }
        .certificate-document { height: 660px; padding: 9px; border: 6px solid #143d4a; background: #f9f2dd; }
        .certificate-document__border { position: relative; height: 600px; padding: 27px 50px; border: 2px solid #c9954b; text-align: center; }
        .certificate-document__corner { position: absolute; width: 28px; height: 28px; border-color: #bf8740; }
        .certificate-document__corner--tl { top: 10px; left: 10px; border-top: 2px solid; border-left: 2px solid; }
        .certificate-document__corner--tr { top: 10px; right: 10px; border-top: 2px solid; border-right: 2px solid; }
        .certificate-document__corner--bl { bottom: 10px; left: 10px; border-bottom: 2px solid; border-left: 2px solid; }
        .certificate-document__corner--br { bottom: 10px; right: 10px; border-bottom: 2px solid; border-right: 2px solid; }
        .certificate-document__header { height: 53px; border-bottom: 1px solid #d8bf8b; text-align: left; }
        .certificate-document__brandlockup { position: relative; padding-left: 52px; }
        .certificate-document__emblem { position: absolute; top: 0; left: 0; width: 38px; height: 38px; padding-top: 11px; border: 2px solid #b65332; border-radius: 50%; color: #b65332; font-size: 9px; font-weight: bold; text-align: center; }
        .certificate-document__brand { display: block; color: #b65332; font-size: 19px; font-weight: bold; letter-spacing: 3px; }
        .certificate-document__brandlockup small { display: block; margin-top: 1px; color: #70837b; font-size: 7px; letter-spacing: 1.5px; }
        .certificate-document__header-mark { position: absolute; top: 30px; right: 50px; color: #967038; font-size: 9px; font-weight: bold; letter-spacing: 2px; }
        .certificate-document__body { position: absolute; top: 145px; right: 64px; left: 64px; }
        .certificate-document__eyebrow { margin: 0 0 9px; color: #9d7339; font-size: 9px; font-weight: bold; letter-spacing: 4px; }
        .certificate-document h1 { margin: 0; color: #173d4a; font-family: DejaVu Serif, serif; font-size: 30px; font-weight: normal; }
        .certificate-document h1 span { color: #b65332; }
        .certificate-document__intro { margin: 23px 0 3px; color: #60756d; font-size: 10px; }
        .certificate-document h2 { max-width: 700px; margin: 0 auto 11px; padding-bottom: 8px; border-bottom: 1px solid #cda75d; color: #164659; font-family: DejaVu Serif, serif; font-size: 28px; font-weight: normal; overflow-wrap: break-word; }
        .certificate-document__statement { max-width: 680px; margin: 0 auto; color: #486365; font-size: 10px; line-height: 1.55; }
        .certificate-document__statement strong { color: #193d48; }
        .certificate-document__competency { max-width: 670px; margin: 5px auto 0; color: #286b5a; font-size: 11px; font-weight: bold; line-height: 1.45; }
        .certificate-document__stats { position: absolute; right: 125px; bottom: 130px; left: 125px; height: 57px; padding: 11px 0; border-top: 1px solid #dcc693; border-bottom: 1px solid #dcc693; }
        .certificate-document__stats span { display: inline-block; width: 31%; color: #806f4e; font-size: 8px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
        .certificate-document__stats strong { display: block; margin-top: 4px; color: #174455; font-size: 12px; text-transform: none; letter-spacing: 0; }
        .certificate-document__footer { position: absolute; right: 50px; bottom: 25px; left: 50px; height: 85px; text-align: left; }
        .certificate-document__identity { position: absolute; bottom: 4px; left: 0; width: 33%; }
        .certificate-document__identity small, .certificate-document__signature small { display: block; color: #718075; font-size: 8px; }
        .certificate-document__identity strong { display: block; margin: 5px 0; color: #173d49; font-size: 9px; overflow-wrap: break-word; }
        .certificate-document__signature { position: absolute; right: 34%; bottom: 4px; left: 34%; text-align: center; }
        .certificate-document__seal { display: block; width: 29px; height: 29px; margin: 0 auto 6px; padding-top: 8px; border: 1px solid #cda75d; border-radius: 50%; background: #286652; color: #fff; font-size: 9px; font-weight: bold; }
        .certificate-document__signature strong { display: block; padding-top: 5px; border-top: 1px solid #c4a25c; font-size: 9px; }
        .certificate-document__verification { position: absolute; right: 0; bottom: 0; text-align: center; }
        .certificate-document__verification img { display: block; width: 66px; height: 66px; margin: 0 auto 2px; }
        .certificate-document__verification strong, .certificate-document__verification span { display: block; font-size: 6px; }
        .certificate-document__verification strong { color: #967038; letter-spacing: 1px; }
    </style>
</head>
<body>@include('certificates.partials.document')</body>
</html>
