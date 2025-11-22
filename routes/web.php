<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/login.html');
});

Route::get('/login.html', function () {
    return view('login');
});

Route::get('/register.html', function () {
    return view('register');
});

Route::get('/admin-dashboard.html', function () {
    return view('admin-dashboard');
});

Route::get('/user-dashboard.html', function () {
    return view('user-dashboard');
});
