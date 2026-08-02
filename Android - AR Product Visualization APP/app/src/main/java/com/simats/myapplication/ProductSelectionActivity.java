package com.simats.myapplication;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.google.android.material.button.MaterialButton;

public class ProductSelectionActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_product_selection);

        RecyclerView rvProducts = findViewById(R.id.rvProducts);
        rvProducts.setLayoutManager(new LinearLayoutManager(this));
        rvProducts.setAdapter(new ProductAdapter(ProductManager.getProducts()));

        ImageView btnSavedImages = findViewById(R.id.btnSavedImages);
        if (btnSavedImages != null) {
            btnSavedImages.setOnClickListener(v -> {
                Intent intent = new Intent(ProductSelectionActivity.this, SavedImagesActivity.class);
                startActivity(intent);
            });
        }
    }

    private class ProductAdapter extends RecyclerView.Adapter<ProductAdapter.ProductViewHolder> {
        private final ProductManager.Product[] products;

        public ProductAdapter(ProductManager.Product[] products) {
            this.products = products;
        }

        @NonNull
        @Override
        public ProductViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_product, parent, false);
            return new ProductViewHolder(view);
        }

        @Override
        public void onBindViewHolder(@NonNull ProductViewHolder holder, int position) {
            ProductManager.Product product = products[position];
            holder.tvProductName.setText(product.name);
            holder.tvProductDesc.setText(product.description);
            holder.ivProductImage.setImageResource(product.imageResId);

            View.OnClickListener selectListener = v -> {
                ProductManager.selectedProduct = product;
                Intent intent = new Intent(ProductSelectionActivity.this, MainActivity.class);
                startActivity(intent);
            };

            holder.btnSelect.setOnClickListener(selectListener);
            holder.itemView.setOnClickListener(selectListener);
        }

        @Override
        public int getItemCount() {
            return products.length;
        }

        class ProductViewHolder extends RecyclerView.ViewHolder {
            ImageView ivProductImage;
            TextView tvProductName;
            TextView tvProductDesc;
            MaterialButton btnSelect;

            public ProductViewHolder(@NonNull View itemView) {
                super(itemView);
                ivProductImage = itemView.findViewById(R.id.ivProductImage);
                tvProductName = itemView.findViewById(R.id.tvProductName);
                tvProductDesc = itemView.findViewById(R.id.tvProductDesc);
                btnSelect = itemView.findViewById(R.id.btnSelect);
            }
        }
    }
}
