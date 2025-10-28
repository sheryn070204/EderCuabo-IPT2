<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;


/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/




// HTTP Methods Routes - ADD THESE FIRST




//Route::get('/{any?}', function () {
//    return view('welcome');
//})->where('any', '^(?!api).*$');




//Route::get('/{any}', function () {
//return view('app');
//})->where('any', '.*');

//Route::get('/{any}', function () {
  //  return view('app'); // Make sure this is the Blade file containing your <div id="app"></div>
//})->where('any', '.*');


// Specific routes for your React app pages
Route::get('/{any}', function () {
    return view('welcome'); // Ensure 'app.blade.php' contains your React app's root div
})->where('any', '^(?!api).*$');