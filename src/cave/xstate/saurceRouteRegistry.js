'use strict';

const { createRouteInterpreter, createDomainRouteMachine } = require('./createRouteInterpreter');
const { handleWallet } = require('../../domains/wallet/walletHandlers');
const { handleCommerce } = require('../../domains/commerce/commerceHandlers');
const { handleCrypto } = require('../../domains/crypto/portfolioHandlers');
const { handleInvestment } = require('../../domains/investment/investmentHandlers');
const { handleReview } = require('../../domains/review/reviewHandlers');

let _interpreter;

function getSaurceRouteInterpreter() {
  if (!_interpreter) {
    _interpreter = createRouteInterpreter([
      {
        id: 'saurce:walletLedger',
        prefixes: ['wallet/'],
        machine: createDomainRouteMachine('saurce:walletLedger', handleWallet),
      },
      {
        id: 'saurce:investmentPolicy',
        prefixes: ['investment/'],
        machine: createDomainRouteMachine('saurce:investmentPolicy', handleInvestment),
      },
      {
        id: 'saurce:commerceWallet',
        prefixes: ['commerce/'],
        machine: createDomainRouteMachine('saurce:commerceWallet', handleCommerce),
      },
      {
        id: 'saurce:cryptoPortfolio',
        prefixes: ['crypto/'],
        machine: createDomainRouteMachine('saurce:cryptoPortfolio', handleCrypto),
      },
      {
        id: 'saurce:reviewQueue',
        prefixes: ['review/'],
        machine: createDomainRouteMachine('saurce:reviewQueue', handleReview),
      },
    ]);
  }
  return _interpreter;
}

module.exports = { getSaurceRouteInterpreter };
