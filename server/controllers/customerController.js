const mongoose = require('mongoose');
const Customer = require('../model/Customer.js');

const getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find({ storeId: req.store._id });
        res.status(200).json(customers);            
    } catch (error) {
        res.status(404).json({ message: error.message });

    }
};

const getCustomer = async (req, res) => {
    try{
        const customer = await Customer.findOne({
            _id: req.params.id,
            storeId: req.store._id,
        });
        if (!customer) {
            return res.status(404).send(`No customer with id: ${req.params.id}`);
        }
        res.status(200).json(customer);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
}

const createCustomer = async (req, res) => {
    try{
        const customer = await Customer.create({
            ...req.body,
            storeId: req.store._id,
            orders: [],
        });
        res.status(201).json(customer);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }

    };

const updateCustomer = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).send(`No customer with id: ${id}`);
    }
    
    try {
        const updates = { ...req.body };
        delete updates.storeId;
        delete updates.orders;
        const updatedCustomer = await Customer.findOneAndUpdate(
            { _id: id, storeId: req.store._id },
            updates,
            { 
            new: true
            }
        );
        if (!updatedCustomer) {
            return res.status(404).send(`No customer with id: ${id}`);
        }
        res.status(200).json(updatedCustomer);
    }   catch (error) {
        res.status(400).json({ message: error.message });
    }
}

const deleteCustomer = async (req, res) => {
    const { id } = req.params;

    if(!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(404).send(`No customer with id: ${id}`);
    }

    try {
        const deletedCustomer = await Customer.findOneAndDelete({
            _id: id,
            storeId: req.store._id,
        });
        if (!deletedCustomer) {
            return res.status(404).send(`No customer with id: ${id}`);
        }
        res.status(200).json(deletedCustomer);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

module.exports = {
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer
};
