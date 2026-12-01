import { useState } from 'react'
import { LIST_ORDERS, type ListOrder } from '../../domain/homeList'

const LIST_ORDER_KEY = 'subscriptions.homeListOrder'

const FIRST_ORDER: ListOrder = 'date'

const isListOrder = (stored: string | null): stored is ListOrder => LIST_ORDERS.some((order) => order === stored)

function readListOrder() {
  try {
    const stored = localStorage.getItem(LIST_ORDER_KEY)

    return isListOrder(stored) ? stored : FIRST_ORDER
  } catch {
    return FIRST_ORDER
  }
}

function keepListOrder(order: ListOrder) {
  try {
    localStorage.setItem(LIST_ORDER_KEY, order)
  } catch {
    return
  }
}

export function useListOrder() {
  const [order, setOrder] = useState(readListOrder)

  function chooseOrder(chosen: ListOrder) {
    keepListOrder(chosen)
    setOrder(chosen)
  }

  return [order, chooseOrder] as const
}
