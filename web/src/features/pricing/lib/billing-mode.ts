/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import type { PricingModel } from '../types'
import { billingModeLabelKey, getModelPriceDisplay } from './billing-display'
import { withBasePricing } from './plugin-pricing'

export type BillingModeLabelKey =
  | 'Per Second'
  | 'Per Request'
  | 'Dynamic Pricing'
  | 'Token-based'
  | 'Billing unit unconfirmed'

export function getBillingModeLabelKey(
  listedModel: PricingModel
): BillingModeLabelKey {
  const model = withBasePricing(listedModel)
  return billingModeLabelKey(getModelPriceDisplay(model))
}
