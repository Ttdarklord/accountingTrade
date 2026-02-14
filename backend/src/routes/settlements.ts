import express from 'express';
import db from '../database/connection';
import { SettlementService } from '../services/settlementService';
import { requireAuth } from '../middleware/auth';

const router = express.Router();

// All settlement routes require authentication
router.use(requireAuth);

// GET /api/settlements/summary - Get settlement summary for dashboard
router.get('/summary', async (req, res) => {
  try {
    const summary = db.prepare(`
      SELECT
        COUNT(*) as total_settlements,
        SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_settlements,
        SUM(CASE WHEN status = 'PARTIAL' THEN 1 ELSE 0 END) as partial_settlements,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_settlements
      FROM trades
    `).get() as any;

    res.json({
      success: true,
      data: {
        total_settlements: summary?.total_settlements || 0,
        pending_settlements: summary?.pending_settlements || 0,
        partial_settlements: summary?.partial_settlements || 0,
        completed_settlements: summary?.completed_settlements || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch settlement summary',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// TODO: Implement trade settlement progress endpoint
// GET /api/settlements/trade/:id - Get settlement progress for a specific trade
// router.get('/trade/:id', async (req, res) => {
//   try {
//     const tradeId = parseInt(req.params.id);
//     
//     if (isNaN(tradeId)) {
//       return res.status(400).json({
//         success: false,
//         error: 'Invalid trade ID'
//       });
//     }
//     
//     const progress = SettlementService.getTradeSettlementProgress(tradeId);
//     
//     res.json({
//       success: true,
//       data: progress
//     });
//   } catch (error) {
//     if (error instanceof Error && error.message === 'Trade not found') {
//       return res.status(404).json({
//         success: false,
//         error: 'Trade not found'
//       });
//     }
//     
//     res.status(500).json({
//       success: false,
//       error: 'Failed to fetch trade settlement progress',
//       details: error instanceof Error ? error.message : 'Unknown error'
//     });
//   }
// });

// POST /api/settlements/process/:receiptId - Manually trigger settlement processing for a receipt
router.post('/process/:receiptId', async (req, res) => {
  try {
    const receiptId = parseInt(req.params.receiptId);
    
    if (isNaN(receiptId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid receipt ID'
      });
    }

    const result = SettlementService.processReceipt(receiptId);
    
    res.json({
      success: result.success,
      message: result.message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to process settlement',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// TODO: Implement settlement reversal
// DELETE /api/settlements/reverse/:receiptId - Manually reverse settlement for a receipt
// router.delete('/reverse/:receiptId', async (req, res) => {
//   try {
//     const receiptId = parseInt(req.params.receiptId);
//     
//     if (isNaN(receiptId)) {
//       return res.status(400).json({
//         success: false,
//         error: 'Invalid receipt ID'
//       });
//     }
//     
//     SettlementService.reverseReceiptSettlement(receiptId);
//     
//     res.json({
//       success: true,
//       message: 'Settlement reversal completed successfully'
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       error: 'Failed to reverse settlement',
//       details: error instanceof Error ? error.message : 'Unknown error'
//     });
//   }
// });

// POST /api/settlements/reprocess - Reprocess all receipts for settlement
router.post('/reprocess', async (req, res) => {
  try {
    const result = SettlementService.reprocessAllReceipts();
    
    res.json({
      success: result.success,
      message: result.message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to reprocess settlements',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router; 