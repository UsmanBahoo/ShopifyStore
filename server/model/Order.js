const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        storeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store',
            required: true,
            index: true
        },
        date: {
            type: Date,
            default: Date.now
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: true
        },
        channel: [
            {
                type: String,
                enum: ['Online', 'In-Store', 'Phone', ],
                required: true
            }
        ],
        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },
        shippingAmount: {
            type: Number,
            min: 0,
            default: 0
        },
        currency: {
            type: String,
            enum: ['PKR', 'USD'],
            default: 'USD'
        },
        paymentMethod: {
            type: String,
            enum: ['PayFast', 'Bank Deposit', 'Cash on Delivery'],
            default: 'Cash on Delivery'
        },
        paymentStatus: {
            type: String,
            enum: ['Pending', 'Paid', 'Failed'],
            default: 'Pending'
        },
        fulfillmentStatus: {
            type: String,
            enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'On hold', 'Cancelled'],
            default: 'Pending'
        },
        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true
                },
                variantId: {
                    type: mongoose.Schema.Types.ObjectId
                },
                variantOption: {
                    type: String,
                    default: ''
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1
                },
                price: {
                    type: Number,
                    required: true,
                    min: 0
                }
            }
        ],
        deliveryStatus: {
            type: String,
            enum: ['Pending', 'Processing', 'Shipped', 'Delivered'],
            default: 'Pending'
        },
        deliveryMethod : {
            type: String,
            enum: ['Standard', 'Express', 'Overnight'],
            default: 'Standard'
        },
        archived: {
            type: Boolean,
            default: false
        },
        shippingAddress: {
            address: { type: String, trim: true },
            city: { type: String, trim: true }
        },
        tags: {
            type: [String],
            default: []
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);

    