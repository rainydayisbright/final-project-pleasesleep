<?php
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['*'], // หรือเจาะจง React ก็ได้ เช่น 'http://frontend:3000'
    'allowed_headers' => ['*'],
    'supports_credentials' => false,
];
?>