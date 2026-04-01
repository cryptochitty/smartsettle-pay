// ─── SmartSettle Pay — Wallet Utilities ──────────────────────────────────────

import { CHAIN, CUSD_ADDRESS, ERC20_ABI } from "./constants";

/**
 * Connect to MiniPay (or any injected wallet).
 * MiniPay injects window.ethereum with isMiniPay = true.
 * Returns { provider, signer, account }
 */
export async function connectWallet() {
  const eth = window.ethereum;
  if (!eth) throw new Error("No wallet found. Open in Opera Mini with MiniPay.");

  const accounts = await eth.request({ method: "eth_requestAccounts" });
  if (!accounts?.length) throw new Error("No accounts returned");

  await ensureCorrectChain(eth);

  // Dynamic import of ethers to keep bundle small
  const { ethers } = await import("ethers");
  const provider = new ethers.providers.Web3Provider(eth);
  const signer = provider.getSigner();

  return { provider, signer, account: accounts[0] };
}

/**
 * Switch wallet to Celo network (mainnet or testnet).
 */
export async function ensureCorrectChain(eth) {
  const currentChainId = await eth.request({ method: "eth_chainId" });
  if (currentChainId === CHAIN.chainId) return;

  try {
    await eth.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: CHAIN.chainId }],
    });
  } catch (err) {
    if (err.code === 4902) {
      // Chain not added yet — add it
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [CHAIN],
      });
    } else {
      throw err;
    }
  }
}

/**
 * Get cUSD balance for an address.
 */
export async function getCusdBalance(address, provider) {
  const { ethers } = await import("ethers");
  const token = new ethers.Contract(CUSD_ADDRESS, ERC20_ABI, provider);
  const raw = await token.balanceOf(address);
  return parseFloat(ethers.utils.formatUnits(raw, 18));
}

/**
 * Approve SmartSettle contract to spend cUSD.
 */
export async function approveCusd(amountUSD, signer, spenderAddress) {
  const { ethers } = await import("ethers");
  const token = new ethers.Contract(CUSD_ADDRESS, ERC20_ABI, signer);
  const amountWei = ethers.utils.parseUnits(amountUSD.toFixed(18), 18);
  const tx = await token.approve(spenderAddress, amountWei);
  await tx.wait();
  return tx;
}
