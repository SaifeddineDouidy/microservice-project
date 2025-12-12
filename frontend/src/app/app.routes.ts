import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { LoginComponent } from './components/login/login.component';
import { ProductsComponent } from './components/products/products.component';
import { OrderComponent } from './components/order/order.component';
import { OrderSuccessComponent } from './components/order-success/order-success.component';
import { DirectOrderComponent } from './components/direct-order/direct-order.component';

export const routes: Routes = [
    { path: '', redirectTo: '/direct-order', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'products', component: ProductsComponent, canActivate: [authGuard] },
    { path: 'order', component: OrderComponent, canActivate: [authGuard] },
    { path: 'order-success', component: OrderSuccessComponent, canActivate: [authGuard] },
    // Direct order page - requires Keycloak login
    { path: 'direct-order', component: DirectOrderComponent, canActivate: [authGuard] },
    { path: '**', redirectTo: '/direct-order' }
];
