const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
    {
        storeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Store',
            required: true,
            index: true
        },
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true },
        phone: { type: String },
        location: { type: String },

        orders: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Order'
            }
        ]
    }
)

customerSchema.index(
    { storeId: 1, email: 1 },
    {
        unique: true,
        partialFilterExpression: { storeId: { $type: 'objectId' } }
    }
);

module.exports = mongoose.model('Customer', customerSchema);