const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Request = require('../models/Request');
const { Notification, AuditLog } = require('../models/NotificationAudit');
const { memoryStore } = require('../config/db');
const { notifyUserWithTemplate } = require('../utils/whatsappService');

const withDbTimeout = (promise, ms = 5000) => {
  const effectiveMs = Math.max(ms || 5000, 5000);
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('DB operation timeout')), effectiveMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

const generatePaymentId = () => {
  return `PAY-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`;
};

// @desc    Initiate or record payment for a request (Online or Offline)
// @route   POST /api/payments
// @access  Private
exports.createPayment = async (req, res) => {
  try {
    const { requestId, amount, paymentMethod, transactionReference, notes } = req.body;

    if (!requestId || !amount || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Request ID, amount, and payment method are required' });
    }

    let request = null;
    if (mongoose.connection.readyState === 1) {
      try {
        request = await withDbTimeout(Request.findById(requestId), 500);
      } catch (e) {
        request = null;
      }
    }

    if (!request) {
      request = (memoryStore.requests || []).find(r => String(r._id) === String(requestId) || String(r.requestId) === String(requestId));
    }

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    const paymentId = generatePaymentId();
    const isOffline = paymentMethod === 'OFFLINE';
    const isRecordedByAdmin = req.user.role === 'ADMIN';

    const status = isOffline
      ? (isRecordedByAdmin ? 'OFFLINE_PAYMENT' : 'PENDING')
      : 'PAID';

    const payData = {
      _id: `pay_${Date.now()}`,
      paymentId,
      requestId: request._id || requestId,
      requestNumber: request.requestId,
      userId: req.user.id,
      amount: Number(amount),
      paymentMethod,
      paymentStatus: status,
      transactionReference: transactionReference || `TXN-${Date.now()}`,
      recordedByAdminId: isRecordedByAdmin ? req.user.id : null,
      notes: notes || (isOffline ? 'Offline Cash/UPI Payment to AgriSmart Coordinator' : 'Online Payment Verified'),
      createdAt: new Date()
    };

    let payment = null;
    if (mongoose.connection.readyState === 1) {
      try {
        payment = await withDbTimeout(Payment.create({
          paymentId,
          requestId: request._id,
          requestNumber: request.requestId,
          userId: req.user.id,
          amount: Number(amount),
          paymentMethod,
          paymentStatus: status,
          transactionReference: payData.transactionReference,
          recordedByAdminId: isRecordedByAdmin ? req.user.id : null,
          notes: payData.notes
        }), 500);
      } catch (e) {
        payment = null;
      }
    }

    if (!payment) {
      payment = payData;
      if (!memoryStore.payments) memoryStore.payments = [];
      memoryStore.payments.push(payment);
    }

    // Update Request payment status
    request.paymentStatus = status === 'PAID' ? 'PAID' : (status === 'OFFLINE_PAYMENT' ? 'OFFLINE_PAYMENT' : 'PENDING');
    request.paymentMethod = paymentMethod;
    if (request.status === 'PAYMENT_PENDING' || request.status === 'PRICE_CONFIRMED') {
      request.status = 'PAYMENT_CONFIRMED';
    }

    if (!request.statusHistory) request.statusHistory = [];
    request.statusHistory.push({
      status: request.status,
      updatedBy: req.user.id,
      updatedByName: req.user.name || 'User',
      note: `Payment recorded via ${paymentMethod}. Reference: ${payment.transactionReference}`,
      timestamp: new Date()
    });

    if (mongoose.connection.readyState === 1 && typeof request.save === 'function') {
      try {
        await withDbTimeout(request.save(), 5000);
      } catch (e) {}
    }

    notifyUserWithTemplate({
      userId: req.user.id,
      eventType: 'PAYMENT_RECEIPT',
      templateKey: 'paymentAlert',
      vars: {
        reqId: request.requestId,
        amount,
        method: paymentMethod,
        status,
        ref: payment.transactionReference
      }
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: `Payment of ₹${amount} recorded successfully`,
      data: payment
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payments for user or request
// @route   GET /api/payments
// @access  Private
exports.getPayments = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role !== 'ADMIN') {
      filter.userId = req.user.id;
    }

    let payments = null;
    if (mongoose.connection.readyState === 1) {
      try {
        payments = await withDbTimeout(Payment.find(filter).sort({ createdAt: -1 }), 500);
      } catch (e) {
        payments = null;
      }
    }

    if (!payments) {
      let list = memoryStore.payments || [];
      if (req.user.role !== 'ADMIN') {
        list = list.filter(p => String(p.userId) === String(req.user.id));
      }
      payments = list;
    }

    return res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
