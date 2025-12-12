import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../auth/auth.service';
import { CommandeRequest } from '../../models/product.model';

@Component({
    selector: 'app-order',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    template: `
    <div class="order-container">
      <header class="header">
        <a routerLink="/products" class="back-link">← Retour aux produits</a>
        <h1>🛍️ Votre Commande</h1>
      </header>

      @if (cartService.items().length === 0) {
        <div class="empty-cart">
          <span class="empty-icon">🛒</span>
          <p>Votre panier est vide</p>
          <a routerLink="/products" class="shop-btn">Voir les produits</a>
        </div>
      } @else {
        <div class="order-content">
          <section class="cart-section">
            <h2>Articles dans le panier</h2>
            @for (item of cartService.items(); track item.product.id) {
              <div class="cart-item">
                <div class="item-info">
                  <span class="item-icon">📦</span>
                  <div>
                    <h4>{{ item.product.libelle }}</h4>
                    <p class="item-price">{{ item.product.prix | currency:'EUR' }}</p>
                  </div>
                </div>
                <div class="item-controls">
                  <button class="qty-btn" (click)="updateQuantity(item.product.id, item.quantity - 1)">−</button>
                  <span class="quantity">{{ item.quantity }}</span>
                  <button class="qty-btn" (click)="updateQuantity(item.product.id, item.quantity + 1)">+</button>
                  <button class="remove-btn" (click)="removeItem(item.product.id)">🗑️</button>
                </div>
              </div>
            }
            <div class="cart-total">
              <span>Total:</span>
              <strong>{{ cartService.total() | currency:'EUR' }}</strong>
            </div>
          </section>

          <section class="form-section">
            <h2>Informations de livraison</h2>
            <form (ngSubmit)="submitOrder()">
              <div class="form-group">
                <label for="prenom">Prénom</label>
                <input type="text" id="prenom" [(ngModel)]="prenom" name="prenom" required placeholder="Votre prénom">
              </div>
              <div class="form-group">
                <label for="nom">Nom</label>
                <input type="text" id="nom" [(ngModel)]="nom" name="nom" required placeholder="Votre nom">
              </div>
              <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" [(ngModel)]="email" name="email" required placeholder="votre@email.com">
              </div>

              @if (error()) {
                <div class="error-message">{{ error() }}</div>
              }

              <button type="submit" class="submit-btn" [disabled]="submitting()">
                @if (submitting()) {
                  <span class="spinner"></span> Envoi en cours...
                } @else {
                  Confirmer la commande
                }
              </button>
            </form>
          </section>
        </div>
      }
    </div>
  `,
    styles: [`
    .order-container {
      min-height: 100vh;
      padding: 2rem;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    }

    .header {
      margin-bottom: 2rem;
    }

    .back-link {
      color: rgba(255, 255, 255, 0.7);
      text-decoration: none;
      font-size: 0.9rem;
    }

    .back-link:hover {
      color: white;
    }

    h1 {
      color: white;
      margin: 0.5rem 0 0;
      font-size: 1.8rem;
    }

    .empty-cart {
      text-align: center;
      padding: 4rem;
      color: white;
    }

    .empty-icon {
      font-size: 4rem;
      display: block;
      margin-bottom: 1rem;
    }

    .shop-btn {
      display: inline-block;
      margin-top: 1rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      text-decoration: none;
      padding: 0.75rem 1.5rem;
      border-radius: 50px;
    }

    .order-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      max-width: 1000px;
      margin: 0 auto;
    }

    @media (max-width: 768px) {
      .order-content {
        grid-template-columns: 1fr;
      }
    }

    section {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 1.5rem;
    }

    h2 {
      color: white;
      font-size: 1.2rem;
      margin: 0 0 1.5rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .cart-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }

    .item-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .item-icon {
      font-size: 1.5rem;
    }

    h4 {
      color: white;
      margin: 0;
      font-size: 1rem;
    }

    .item-price {
      color: #667eea;
      margin: 0.25rem 0 0;
      font-size: 0.9rem;
    }

    .item-controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .qty-btn {
      width: 28px;
      height: 28px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: transparent;
      color: white;
      border-radius: 6px;
      cursor: pointer;
    }

    .qty-btn:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    .quantity {
      color: white;
      min-width: 30px;
      text-align: center;
    }

    .remove-btn {
      background: transparent;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      padding: 0.25rem;
    }

    .cart-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 2px solid rgba(255, 255, 255, 0.1);
      color: white;
      font-size: 1.2rem;
    }

    .cart-total strong {
      color: #667eea;
    }

    .form-group {
      margin-bottom: 1.25rem;
    }

    label {
      display: block;
      color: rgba(255, 255, 255, 0.8);
      margin-bottom: 0.5rem;
      font-size: 0.9rem;
    }

    input {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.05);
      border-radius: 8px;
      color: white;
      font-size: 1rem;
      box-sizing: border-box;
    }

    input::placeholder {
      color: rgba(255, 255, 255, 0.3);
    }

    input:focus {
      outline: none;
      border-color: #667eea;
    }

    .error-message {
      background: rgba(220, 53, 69, 0.2);
      color: #ff6b6b;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }

    .submit-btn {
      width: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 1rem;
      font-size: 1rem;
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: transform 0.2s;
    }

    .submit-btn:hover:not(:disabled) {
      transform: scale(1.02);
    }

    .submit-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class OrderComponent {
    cartService = inject(CartService);
    private orderService = inject(OrderService);
    private authService = inject(AuthService);
    private router = inject(Router);

    nom = '';
    prenom = '';
    email = '';

    submitting = signal(false);
    error = signal<string | null>(null);

    constructor() {
        // Pre-fill email from Keycloak if available
        this.email = this.authService.userEmail;
    }

    updateQuantity(productId: string, quantity: number): void {
        this.cartService.updateQuantity(productId, quantity);
    }

    removeItem(productId: string): void {
        this.cartService.removeFromCart(productId);
    }

    submitOrder(): void {
        if (!this.nom || !this.prenom || !this.email) {
            this.error.set('Veuillez remplir tous les champs');
            return;
        }

        this.submitting.set(true);
        this.error.set(null);

        const order: CommandeRequest = {
            nom: this.nom,
            prenom: this.prenom,
            email: this.email,
            articleLigneCommandeDtoList: this.cartService.items().map(item => ({
                skucode: item.product.libelle.toLowerCase().replace(/\s+/g, '_'),
                prix: item.product.prix,
                quantite: item.quantity
            }))
        };

        this.orderService.createOrder(order).subscribe({
            next: () => {
                this.cartService.clearCart();
                this.router.navigate(['/order-success']);
            },
            error: (err) => {
                console.error('Order error:', err);
                this.error.set('Erreur lors de la commande. Vérifiez que les produits sont en stock.');
                this.submitting.set(false);
            }
        });
    }
}
