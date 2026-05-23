import React from "react";
import SellerLayout from "../../../layouts/SellerLayout";

const AddProduct = () => {
    return (
        <div>
            <form action="" method="POST">
                <label htmlFor="product-name">Product Name</label>
                <input type="text" id="product-name" name="product_name" />
                <label htmlFor="product-description">Product Description</label>
                <textarea
                    id="product-description"
                    name="product_description"
                ></textarea>
                <label htmlFor="product-price">Price</label>
                <input type="number" id="product-price" name="product_price" />
                <button type="submit">Add Product</button>
            </form>
        </div>
    );
};

AddProduct.layout = SellerLayout;
export default AddProduct;
