-- Migration 008: Add database indexes for performance
-- These indexes cover foreign keys and frequently-filtered columns

-- Trades indexes
CREATE INDEX IF NOT EXISTS idx_trades_counterparty_id ON trades(counterparty_id);
CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status);
CREATE INDEX IF NOT EXISTS idx_trades_trade_date ON trades(trade_date);
CREATE INDEX IF NOT EXISTS idx_trades_base_currency ON trades(base_currency);
CREATE INDEX IF NOT EXISTS idx_trades_created_at ON trades(created_at);

-- Payment receipts indexes
CREATE INDEX IF NOT EXISTS idx_payment_receipts_currency ON payment_receipts(currency);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_receipt_date ON payment_receipts(receipt_date);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_payer_id ON payment_receipts(payer_id);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_trading_party_id ON payment_receipts(trading_party_id);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_receiver_account_id ON payment_receipts(receiver_account_id);
CREATE INDEX IF NOT EXISTS idx_payment_receipts_is_deleted ON payment_receipts(is_deleted);

-- Journal entry lines indexes
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_journal_entry_id ON journal_entry_lines(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_account_code ON journal_entry_lines(account_code);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_counterpart_id ON journal_entry_lines(counterpart_id);

-- Journal entries indexes
CREATE INDEX IF NOT EXISTS idx_journal_entries_receipt_id ON journal_entries(receipt_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_trade_id ON journal_entries(trade_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_entry_date ON journal_entries(entry_date);

-- Trade settlements indexes
CREATE INDEX IF NOT EXISTS idx_trade_settlements_trade_id ON trade_settlements(trade_id);
CREATE INDEX IF NOT EXISTS idx_trade_settlements_receipt_id ON trade_settlements(receipt_id);

-- Trade positions indexes
CREATE INDEX IF NOT EXISTS idx_trade_positions_original_trade_id ON trade_positions(original_trade_id);
CREATE INDEX IF NOT EXISTS idx_trade_positions_currency ON trade_positions(currency);

-- Counterpart statement lines indexes
CREATE INDEX IF NOT EXISTS idx_counterpart_statement_lines_counterpart_id ON counterpart_statement_lines(counterpart_id);
CREATE INDEX IF NOT EXISTS idx_counterpart_statement_lines_currency ON counterpart_statement_lines(currency);
CREATE INDEX IF NOT EXISTS idx_counterpart_statement_lines_transaction_date ON counterpart_statement_lines(transaction_date);
CREATE INDEX IF NOT EXISTS idx_counterpart_statement_lines_receipt_id ON counterpart_statement_lines(receipt_id);
CREATE INDEX IF NOT EXISTS idx_counterpart_statement_lines_trade_id ON counterpart_statement_lines(trade_id);

-- Counterpart balances indexes
CREATE INDEX IF NOT EXISTS idx_counterpart_balances_counterpart_id ON counterpart_balances(counterpart_id);

-- Bank accounts indexes
CREATE INDEX IF NOT EXISTS idx_bank_accounts_counterpart_id ON bank_accounts(counterpart_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_currency ON bank_accounts(currency);

-- User sessions indexes
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
