# Blog Management System - Laravel Full Stack Application

A complete blog management system with role-based authentication (Admin/User), built with Laravel, Sanctum, Bootstrap, and vanilla JavaScript.

## Features

- **Authentication**: User registration and login with Laravel Sanctum token-based authentication
- **Role-Based Access**: Admin and User roles with different permissions
- **Admin Features**: Create, Read, Update, Delete blogs with image upload
- **User Features**: View only unseen blogs, mark blogs as viewed
- **Image Support**: JPEG, PNG, JPG, GIF, WEBP, AVIF, SVG, BMP formats

## Requirements

- PHP >= 8.2
- Composer
- MySQL


## Installation

### 1. Extract the Project

Extract the zip file to your desired location.

### 2. Install Dependencies

```bash
composer install
```

This will install the `vendor` folder with all required packages including Laravel and Sanctum.


Generate application key:

```bash
php artisan key:generate
```

### 3. Database Configuration

Update `.env` file with your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=blog
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

**Note**: Create a database named `blog` in your MySQL before running migrations.

### 4. Run Migrations and Seeders

```bash
php artisan migrate
php artisan db:seed
```

This will:
- Create all necessary database tables
- Seed default roles (Admin and User)

### 5. Create Storage Link

```bash
php artisan storage:link
```

This creates a symbolic link for image storage access.

### 6. Create Admin User

Run Laravel Tinker:

```bash
php artisan tinker
```

Then execute:

```php
$adminRole = App\Models\Role::where('name', 'Admin')->first();
App\Models\User::create([
    'name' => 'Admin',
    'email' => 'admin@gmail.com',
    'password' => bcrypt('Admin@1234'),
    'role_id' => $adminRole->id,
]);
exit
```

Replace `admin@gmail.com` and `Admin@1234` with your desired credentials.

### 7. Start Development Server

```bash
php artisan serve
```

The application will be available at `http://localhost:8000`

## Accessing the Application

- **Login Page**: `http://localhost:8000/login.html`
- **Register Page**: `http://localhost:8000/register.html`
- **Admin Dashboard**: `http://localhost:8000/admin-dashboard.html` (Admin only)
- **User Dashboard**: `http://localhost:8000/user-dashboard.html`

## Default Login Credentials

After creating admin user in step 7, use:
- **Email**: admin@gmail.com (or the email you set)
- **Password**: Admin@1234 (or the password you set)



## Technology Stack

- **Backend**: Laravel 12, Laravel Sanctum
- **Frontend**: Blade Templates, Bootstrap 5, Vanilla JavaScript
- **Database**: MySQL
- **Authentication**: Laravel Sanctum (SPA Token Authentication)

## Notes

- Images are stored in `storage/app/public/blogs`
- Token is stored in browser's localStorage
- All API requests require `Authorization: Bearer {token}` header
- Unauthorized requests automatically redirect to login page

## Troubleshooting

- **Migration Error**: Ensure database exists and credentials in `.env` are correct
- **Storage Link Error**: Run `php artisan storage:link` again
- **Permission Denied**: Check file permissions on `storage` and `bootstrap/cache` folders
- **Token Issues**: Clear browser localStorage and login again

