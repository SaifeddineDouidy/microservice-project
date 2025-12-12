import { Injectable, signal, computed } from '@angular/core';
import { CartItem, Product } from '../models/product.model';

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private cartItems = signal<CartItem[]>([]);

    readonly items = this.cartItems.asReadonly();

    readonly itemCount = computed(() =>
        this.cartItems().reduce((sum, item) => sum + item.quantity, 0)
    );

    readonly total = computed(() =>
        this.cartItems().reduce((sum, item) => sum + (item.product.prix * item.quantity), 0)
    );

    addToCart(product: Product, quantity: number = 1): void {
        const items = this.cartItems();
        const existingIndex = items.findIndex(item => item.product.id === product.id);

        if (existingIndex >= 0) {
            const updated = [...items];
            updated[existingIndex] = {
                ...updated[existingIndex],
                quantity: updated[existingIndex].quantity + quantity
            };
            this.cartItems.set(updated);
        } else {
            this.cartItems.set([...items, { product, quantity }]);
        }
    }

    removeFromCart(productId: string): void {
        this.cartItems.set(this.cartItems().filter(item => item.product.id !== productId));
    }

    updateQuantity(productId: string, quantity: number): void {
        if (quantity <= 0) {
            this.removeFromCart(productId);
            return;
        }

        const items = this.cartItems();
        const index = items.findIndex(item => item.product.id === productId);
        if (index >= 0) {
            const updated = [...items];
            updated[index] = { ...updated[index], quantity };
            this.cartItems.set(updated);
        }
    }

    clearCart(): void {
        this.cartItems.set([]);
    }
}
