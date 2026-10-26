<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <title>{{ $product->name }} | {{ $siteName }}</title>
    <meta name="description" content="{{ $description }}">
    <link rel="canonical" href="{{ $url }}">

    <meta property="og:type" content="product">
    <meta property="og:site_name" content="{{ $siteName }}">
    <meta property="og:title" content="{{ $product->name }} - {{ number_format((float) $product->price, 0, ',', ' ') }} MAD">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ $url }}">
    @if($image)
        <meta property="og:image" content="{{ $image }}">
    @endif
    <meta name="twitter:card" content="summary_large_image">

    <meta http-equiv="refresh" content="0;url={{ $url }}">
</head>
<body>
    <p><a href="{{ $url }}">{{ $product->name }}</a></p>
</body>
</html>