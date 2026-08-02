package com.simats.myapplication;

public class ProductManager {
    public static Product selectedProduct;

    public static class Product {
        public String id;
        public String name;
        public String description;
        public int imageResId;
        public int modelResId;

        public Product(String id, String name, String description, int imageResId, int modelResId) {
            this.id = id;
            this.name = name;
            this.description = description;
            this.imageResId = imageResId;
            this.modelResId = modelResId;
        }
    }

    public static Product[] getProducts() {
        return new Product[]{
            new Product("chair", "Ergonomic Office Chair", 
                "This chair is designed for maximum comfort and support during long work hours. Features adjustable lumbar support, breathable mesh back, and smooth-rolling casters.", 
                R.drawable.chair, R.raw.chair),
            new Product("desk_lamp", "Modern Desk Lamp", 
                "Sleek and minimalist desk lamp with adjustable brightness. Perfect for late-night studying or working. Includes wireless charging base.", 
                R.drawable.desk_lamp, R.raw.desk_lamp),
            new Product("gaming_laptop", "Gaming Laptop", 
                "High-performance gaming laptop with dedicated RGB lighting, an ultra-fast refresh rate display, and advanced cooling system for smooth gameplay.", 
                R.drawable.gaming_laptop, R.raw.gaming_laptop),
            new Product("study_table", "Wooden Study Table", 
                "Spacious solid wood study table providing ample workspace. Built-in storage drawers help keep your study or office area neatly organized.", 
                R.drawable.study_table, R.raw.study_table),
            new Product("studylaptop_table", "Portable Laptop Table", 
                "Lightweight and foldable bed table for comfortable working or dining. Adjustable height and angle for the perfect ergonomic posture.", 
                R.drawable.studylaptop_table, R.raw.studylaptop_table),
            new Product("dining_table", "Dining Table",
                "Spacious and elegant dining table for your family dinners. Made with premium wooden finish.",
                R.drawable.dining_table, R.raw.dining_table),
            new Product("haier_refrigerator", "Haier Refrigerator",
                "Modern refrigerator with spacious compartments, energy efficient cooling, and a sleek design.",
                R.drawable.haier_refrigerator, R.raw.haier_refrigerator),
            new Product("modern_sofa", "Modern Sofa",
                "Comfortable and stylish modern sofa, perfect to enhance your living room aesthetics.",
                R.drawable.modern_sofa, R.raw.modern__sofa),
            new Product("office_chair", "Executive Office Chair",
                "Premium executive office chair with high-back support, ergonomic design, and adjustable armrests.",
                R.drawable.office_chair, R.raw.office_chair),
            new Product("smart_tv", "Smart TV",
                "Ultra HD Smart TV with vibrant colors, seamless streaming capabilities, and minimalist bezels.",
                R.drawable.smart_tv, R.raw.smart_tv),
            new Product("dove_poster", "Dove Poster",
                "A beautiful decorative poster featuring a minimalist dove design.",
                R.drawable.dove_picture, R.raw.dove_poster),
            new Product("mars_poster", "Mars Poster",
                "A stunning cosmic poster depicting the red planet Mars in high definition.",
                R.drawable.mars_poster, R.raw.mars_poster),
            new Product("wall_picture", "Wall Picture Frame",
                "An elegant wall picture frame to add character and warmth to your living space.",
                R.drawable.wall_picture, R.raw.wall_picture),
            new Product("wall_outlet_american", "American Wall Outlet",
                "Standard US electrical wall outlet fixture.",
                R.drawable.switch_board, R.raw.wall_outlet_american)
        };
    }

    public static Product getSelectedProduct() {
        if (selectedProduct == null) {
            selectedProduct = getProducts()[0];
        }
        return selectedProduct;
    }
}
