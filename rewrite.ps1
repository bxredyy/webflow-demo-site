$count = 0;

Get-ChildItem -Path "." -Recurse -Include *.html,*.css,*.js |
ForEach-Object {
  $content = Get-Content $_.FullName -Raw;
  $original = $content;

  # Webflow CDN
  $content = $content -replace '_cdn\.prod\.website-files\.com', 'assets/webflow-cdn';

  # Cloudflare CDN
  $content = $content -replace '_d3e54v103j8qbb\.cloudfront\.net', 'assets/cloudfront';

  # jsDelivr CDN
  $content = $content -replace 'cdn\.jsdelivr\.net', 'assets/jsdelivr';

  # Google Ajax CDN
  $content = $content -replace '_ajax\.googleapis\.com', 'assets/ajax-google';

  # Lenis offbrand script
  $content = $content -replace 'https://assets-global\.website-files\.com/[^"'' ]*lenis-offbrand\.txt', 'assets/js/lenis-offbrand.js';

  # Google Fonts
  $content = $content -replace 'href="https://fonts\.googleapis\.com[^"]*"', 'href="assets/fonts/google-fonts.css"';

  # fonts.gstatic
  $content = $content -replace 'https://fonts\.gstatic\.com/([^)"'']*)', 'assets/fonts/$1';

  if ($original -ne $content) {
    $count++
  }

  $content | Set-Content $_.FullName
}

Write-Host "Modified files: $count"
