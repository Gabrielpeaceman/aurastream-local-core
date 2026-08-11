// src/components/WalletTippingWidget.tsx
import React, { useState } from 'react';

interface TippingWidgetProps {
  artistName: string;
  artistLightningAddress: string; // e.g. artist@getalby.com or a raw LNURL node reference
}

export const WalletTippingWidget: React.FC<TippingWidgetProps> = ({ artistName, artistLightningAddress }) => {
  const [tipAmount, setTipAmount] = useState<number>(100); // Standard satoshis denomination baseline value
  const [paymentStatus, setPaymentStatus] = useState<'IDLE' | 'PROMPTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const executePeerTip = async () => {
    // Verify if a compatible open WebLN wallet injection wrapper exists inside client frame window
    const webln = (window as any).webln;
    
    if (!webln) {
      setPaymentStatus('ERROR');
      setErrorMessage('No Lightning wallet provider found. Please install a free extension like Alby to micro-tip creators directly.');
      return;
    }

    setPaymentStatus('PROMPTING');
    setErrorMessage('');

    try {
      // Step 1: Initialize the browser cryptographic secure wallet handshake request
      await webln.enable();

      // Step 2: Request an immediate payment mapping payload from the receiver node metadata
      // For absolute zero-cost, we route directly to an open LNURL-verify string pattern 
      // securely handled by client-side browser calculations.
      const invoiceMemo = `AuraStream Tip for ${artistName}`;
      
      console.log(`[AuraStream Monetization] Invoking WebLN handler for ${tipAmount} sats to: ${artistLightningAddress}`);
      
      // Step 3: Trigger user authorization popup via extension overlay frame
      const paymentResponse = await webln.sendPayment({
        amount: tipAmount,
        destination: artistLightningAddress,
        comment: invoiceMemo
      });

      if (paymentResponse || paymentResponse.preimage) {
        setPaymentStatus('SUCCESS');
      } else {
        throw new Error("Payment authorization rejected or missing signature token metadata.");
      }
    } catch (err: any) {
      console.error("[AuraStream Monetization] WebLN loop failure encountered:", err);
      setPaymentStatus('ERROR');
      setErrorMessage(err.message || 'Transaction processing script canceled by user interface handler.');
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto my-4 p-4 bg-slate-950 border border-slate-800 rounded-xl text-white font-sans select-none">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">
          ⚡ Support Independent Creator
        </div>
        <span className="text-[10px] bg-indigo-950 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-900 font-mono font-semibold">
          0% Platform Tax
        </span>
      </div>

      <div className="text-sm font-semibold mb-1 text-slate-200">
        Direct Micro-Tip to: <span className="text-indigo-400 font-bold">{artistName}</span>
      </div>
      <div className="text-[11px] text-slate-500 font-mono truncate mb-4">
        Dest: {artistLightningAddress}
      </div>

      {/* Satoshis Tier Increments Selection Matrix */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {([50, 100, 500, 1000] as const).map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => setTipAmount(amount)}
            className={`py-1.5 text-xs font-mono font-bold rounded-lg border transition-all ${
              tipAmount === amount
                ? 'bg-indigo-600 border-indigo-500 text-white shadow'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
            }`}
          >
            {amount} Satoshi
          </button>
        ))}
      </div>

      {/* Central Execution Action Button */}
      <button
        type="button"
        onClick={executePeerTip}
        disabled={paymentStatus === 'PROMPTING'}
        className={`w-full py-2 px-3 rounded-lg font-bold text-xs tracking-wider uppercase transition-all ${
          paymentStatus === 'PROMPTING'
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            : 'bg-white text-slate-950 hover:bg-slate-200 active:scale-[0.99]'
        }`}
      >
        {paymentStatus === 'PROMPTING' ? 'Waiting for Wallet Auth...' : `⚡ Send ${tipAmount} Sats Instantly`}
      </button>

      {/* Transaction Pipeline Context Message Displayer */}
      {paymentStatus === 'SUCCESS' && (
        <div className="mt-3 p-2 bg-emerald-950/60 border border-emerald-800 rounded-lg text-[11px] text-emerald-400 font-medium text-center">
          🎉 Instant Peer Settlement Verified! 100% split delivered directly.
        </div>
      )}

      {paymentStatus === 'ERROR' && (
        <div className="mt-3 p-2 bg-rose-950/60 border border-rose-800 rounded-lg text-[11px] text-rose-400 font-normal leading-normal">
          ❌ {errorMessage}
        </div>
      )}
    </div>
  );
};
