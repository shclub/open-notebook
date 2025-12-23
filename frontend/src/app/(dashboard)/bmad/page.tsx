'use client'

import { useState } from 'react'
import { AppShell } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BMADList } from './components/BMADList'
import { BMADExecutor } from './components/BMADExecutor'
import { useBMAD } from '@/lib/hooks/use-bmad'
import { BMADMethodology } from '@/lib/types/bmad'
import { Target, Play, RefreshCw } from 'lucide-react'

export default function BMADPage() {
  const [activeTab, setActiveTab] = useState('methodologies')
  const [selectedMethodology, setSelectedMethodology] = useState<BMADMethodology | undefined>()
  const { data: methodologies, isLoading, refetch } = useBMAD()

  const handleExecute = (methodology: BMADMethodology) => {
    setSelectedMethodology(methodology)
    setActiveTab('executor')
  }

  return (
    <AppShell>
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold">BMAD 방법론</h1>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="max-w-5xl">
            <p className="text-muted-foreground">
              BMAD (Build, Measure, Analyze, Deploy) 방법론을 사용하여 프로젝트를 체계적으로 관리하세요.
              각 단계를 정의하고 실행하여 일관된 워크플로우를 구축할 수 있습니다.
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                작업 공간 선택
              </p>
              <TabsList aria-label="BMAD views" className="w-full max-w-xl">
                <TabsTrigger value="methodologies" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  방법론 관리
                </TabsTrigger>
                <TabsTrigger
                  value="executor"
                  className="flex items-center gap-2"
                  disabled={!selectedMethodology}
                >
                  <Play className="h-4 w-4" />
                  실행
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="methodologies" className="space-y-6">
              <BMADList
                methodologies={methodologies}
                isLoading={isLoading}
                onExecute={handleExecute}
              />
            </TabsContent>

            <TabsContent value="executor">
              {selectedMethodology ? (
                <BMADExecutor
                  methodology={selectedMethodology}
                  onClose={() => {
                    setSelectedMethodology(undefined)
                    setActiveTab('methodologies')
                  }}
                />
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  실행할 방법론을 선택해주세요
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppShell>
  )
}

