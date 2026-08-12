// src/components/WalletTippingWidget.tsx
import React, { useState } from 'react';

interface TippingWidgetProps {
  artistName: string;
  artistLightningAddress: string; // Must be email-style, e.g. artist@domain.com
}

export const WalletTippingWidget: React.FC<TippingWidgetProps> = ({ artistName, artistLightningAddress }) => {
  const [tipAmount, setTipAmount] = useState<number>(100);
  const [paymentStatus, setPaymentStatus] = useState<'IDLE' | 'PROMPTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState<string>('');

  /**
   * Zero-Cost Client-Side LNURL Resolver
   * Converts an email-style Lightning Address into a valid BOLT11 invoice string
   */
  const fetchInvoiceFromLightningAddress = async (lnAddress: string, satoshis: number, memo: string): Promise<string> => {
    const parts = lnAddress.split('@');
    if (parts.length !== 2) throw new Error("Invalid email-style Lightning Address format.");

    const [username, domain] = parts;
    // Step A: Request the payment configuration parameters from the destination domain
    const initialEndpoint = `https://${domain}/.well-known/lnurlp/${username}`;

    const paramsResponse = await fetch(initialEndpoint);
    if (!paramsResponse.ok) throw new Error(`Failed to resolve provider parameters from ${domain}`);
    const paramsData = await paramsResponse.json();

    // Convert Satoshis to Millisatoshis (msat) required by the protocol
    const amountInMsat = satoshis * 1000;

    // Safety checks against the receiver node's boundary rules
    if (amountInMsat < paramsData.minSendable || amountInMsat > paramsData.maxSendable) {
      throw new Error(`Amount outside acceptable provider boundaries (${paramsData.minSendable / 1000} - ${paramsData.maxSendable / 1000} Sats).`);
    }

    // Step B: Fetch the live invoice generation token string payload
    const callbackUrl = `${paramsData.callback}?amount=${amountInMsat}&comment=${encodeURIComponent(memo)}`;
    const invoiceResponse = await fetch(callbackUrl);
    if (!invoiceResponse.ok) throw new Error("The creator's lightning domain failed to generate a live invoice token.");
    const invoiceData = await invoiceResponse.json();

    if (!invoiceData.pr) throw new Error("Invoice response payload was missing the mandatory BOLT11 payment request string.");
    return invoiceData.pr;
  };

  const executePeerTip = async () => {
    const webln = (window as any).webln;

    if (!webln) {
      setPaymentStatus('ERROR');
      setErrorMessage('No Lightning wallet provider found. Please install a free extension like Alby to micro-tip creators directly.');
      return;
    }

    setPaymentStatus('PROMPTING');
    setErrorMessage('');

    try {
      // Step 1: Initialize browser secure wallet handshake connection request
      await webln.enable();
      const invoiceMemo = `AuraStream Tip for ${artistName}`;

      console.log(`[AuraStream Monetization] Resolving LNURL pay loop for ${tipAmount} sats to: ${artistLightningAddress}`);

      // Step 2: Fetch the actual BOLT11 invoice string using our client-side resolver
      const bolt11Invoice = await fetchInvoiceFromLightningAddress(artistLightningAddress, tipAmount, invoiceMemo);

      // Step 3: Pass the valid invoice string directly to sendPayment per WebLN specification
      const paymentResponse = await webln.sendPayment(bolt11Invoice);

      // Step 4: Use your safe object checking polish with optional chaining for confirmation
      if (paymentResponse?.preimage) {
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

  const rawStringTiers = "21-100-500-1000";
  const processedTiers: number[] = rawStringTiers.split("-").map((val: string) => parseInt(val, 10));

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
        {processedTiers.map((amount: number) => (
          <button
            key={amount}
            type="button"
            onClick={() => setTipAmount(amount)}
            className={`py-1.5 text-xs font-mono font-bold rounded-lg border transition-all ${tipAmount === amount
                ? 'bg-indigo-600 border-indigo-500 text-white shadow'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
              }`}
          >
            {amount} Sats
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={executePeerTip}
        disabled={paymentStatus === 'PROMPTING'}
        className={`w-full py-2 px-3 rounded-lg font-bold text-xs tracking-wider uppercase transition-all ${paymentStatus === 'PROMPTING'
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            : 'bg-white text-slate-950 hover:bg-slate-200 active:scale-[0.99]'
          }`}
      >
        {paymentStatus === 'PROMPTING' ? 'Resolving Network Invoice...' : `⚡ Send ${tipAmount} Sats Instantly`}
      </button>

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
