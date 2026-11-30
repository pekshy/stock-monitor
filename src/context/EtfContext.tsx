import React, { createContext, useContext, useMemo } from 'react'
import { useEtfData } from '../hooks/useEtfData'
import { IndicatorSeries, FearGreedSeries, EtfWithData, EtfMomentumSignal } from '../types'

interface EtfContextType {
  etfs: EtfWithData[]
  priceByDateMap: Map<string, Map<string, number>>
  chinaIndicatorSeries: IndicatorSeries[]
  globalIndicatorSeries: IndicatorSeries[]
  fearGreedSeries: FearGreedSeries | null
  momentumSignals: EtfMomentumSignal[]
  latestDate: string | null
  loading: boolean
  error: string | null
  refresh: () => void
  toggleFocus: (symbol: string) => Promise<void>
}

const EtfContext = createContext<EtfContextType | null>(null)

export function EtfProvider({ children }: { children: React.ReactNode }) {
  const {
    etfs,
    priceByDateMap,
    chinaIndicatorSeries,
    globalIndicatorSeries,
    fearGreedSeries,
    momentumSignals,
    latestDate,
    loading,
    error,
    refresh,
    toggleFocus
  } = useEtfData()
  
  // context value 必须 memo：useEtfData 内部有 10 多个 setState（分批到达），
  // 每次都会让 EtfProvider 重渲染。若 value 每次新建对象，则所有消费者
  // （EtfDetail / Home / TradeBoard）跟着重渲染一遍 —— 详情页一屏 4 张
  // recharts 图，单次渲染 ~700ms，被无关的 state 变化拖着重绘三四次，
  // 表现就是「数据早就到了，K 线图还要再等两三秒才出来」。
  const value = useMemo(() => ({
    etfs,
    priceByDateMap,
    chinaIndicatorSeries,
    globalIndicatorSeries,
    fearGreedSeries,
    momentumSignals,
    latestDate,
    loading,
    error,
    refresh,
    toggleFocus
  }), [
    etfs, priceByDateMap, chinaIndicatorSeries, globalIndicatorSeries, fearGreedSeries,
    momentumSignals, latestDate, loading, error, refresh, toggleFocus
  ])

  return (
    <EtfContext.Provider value={value}>
      {children}
    </EtfContext.Provider>
  )
}

export function useEtfContext() {
  const context = useContext(EtfContext)
  if (!context) {
    throw new Error('useEtfContext must be used within EtfProvider')
  }
  return context
}
