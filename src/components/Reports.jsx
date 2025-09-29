import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
// import { DatePickerWithRange } from '@/components/ui/date-picker'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts'
import { 
  Download, 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Wrench,
  Calendar,
  FileText
} from 'lucide-react'
import { supabase } from '../lib/supabase.jsx'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']

export function Reports() {
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date()
  })
  const [reportType, setReportType] = useState('overview')
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState({
    workOrdersByStatus: [],
    workOrdersByType: [],
    workOrdersByMonth: [],
    costAnalysis: [],
    performanceMetrics: {},
    topIssues: []
  })

  useEffect(() => {
    loadReportData()
  }, [dateRange, reportType])

  const loadReportData = async () => {
    setLoading(true)
    try {
      const fromDate = dateRange.from?.toISOString()
      const toDate = dateRange.to?.toISOString()

      // Buscar ordens de serviço no período
      const { data: workOrders } = await supabase
        .from('work_orders')
        .select(`
          *,
          units(number, blocks(name)),
          areas_common(name, type)
        `)
        .gte('created_at', fromDate)
        .lte('created_at', toDate)

      if (workOrders) {
        // Processar dados para gráficos
        const statusData = processStatusData(workOrders)
        const typeData = processTypeData(workOrders)
        const monthlyData = processMonthlyData(workOrders)
        const costData = processCostData(workOrders)
        const metrics = calculateMetrics(workOrders)
        const topIssues = processTopIssues(workOrders)

        setReportData({
          workOrdersByStatus: statusData,
          workOrdersByType: typeData,
          workOrdersByMonth: monthlyData,
          costAnalysis: costData,
          performanceMetrics: metrics,
          topIssues: topIssues
        })
      }
    } catch (error) {
      console.error('Erro ao carregar dados do relatório:', error)
    } finally {
      setLoading(false)
    }
  }

  const processStatusData = (workOrders) => {
    const statusCount = {}
    workOrders.forEach(wo => {
      statusCount[wo.status] = (statusCount[wo.status] || 0) + 1
    })

    const statusLabels = {
      'aberta': 'Aberta',
      'em_andamento': 'Em Andamento',
      'aguardando_peca': 'Aguardando Peça',
      'concluida': 'Concluída',
      'cancelada': 'Cancelada'
    }

    return Object.entries(statusCount).map(([status, count]) => ({
      name: statusLabels[status] || status,
      value: count,
      status: status
    }))
  }

  const processTypeData = (workOrders) => {
    const typeCount = {}
    workOrders.forEach(wo => {
      typeCount[wo.type] = (typeCount[wo.type] || 0) + 1
    })

    const typeLabels = {
      'eletrico': 'Elétrico',
      'hidraulico': 'Hidráulico',
      'limpeza': 'Limpeza',
      'piscina': 'Piscina',
      'ar_condicionado': 'Ar Condicionado',
      'elevador': 'Elevador',
      'churrasqueira': 'Churrasqueira',
      'iluminacao': 'Iluminação',
      'ofuro': 'Ofurô',
      'outros': 'Outros'
    }

    return Object.entries(typeCount).map(([type, count]) => ({
      name: typeLabels[type] || type,
      count: count,
      type: type
    }))
  }

  const processMonthlyData = (workOrders) => {
    const monthlyCount = {}
    workOrders.forEach(wo => {
      const month = new Date(wo.created_at).toLocaleDateString('pt-BR', { 
        year: 'numeric', 
        month: 'short' 
      })
      monthlyCount[month] = (monthlyCount[month] || 0) + 1
    })

    return Object.entries(monthlyCount).map(([month, count]) => ({
      month,
      count,
      completed: workOrders.filter(wo => 
        new Date(wo.created_at).toLocaleDateString('pt-BR', { 
          year: 'numeric', 
          month: 'short' 
        }) === month && wo.status === 'concluida'
      ).length
    }))
  }

  const processCostData = (workOrders) => {
    const costByType = {}
    workOrders.forEach(wo => {
      if (wo.actual_cost) {
        costByType[wo.type] = (costByType[wo.type] || 0) + parseFloat(wo.actual_cost)
      }
    })

    const typeLabels = {
      'eletrico': 'Elétrico',
      'hidraulico': 'Hidráulico',
      'limpeza': 'Limpeza',
      'piscina': 'Piscina',
      'ar_condicionado': 'Ar Condicionado',
      'elevador': 'Elevador',
      'churrasqueira': 'Churrasqueira',
      'iluminacao': 'Iluminação',
      'ofuro': 'Ofurô',
      'outros': 'Outros'
    }

    return Object.entries(costByType).map(([type, cost]) => ({
      name: typeLabels[type] || type,
      cost: cost,
      type: type
    }))
  }

  const calculateMetrics = (workOrders) => {
    const total = workOrders.length
    const completed = workOrders.filter(wo => wo.status === 'concluida').length
    const avgResolutionTime = calculateAvgResolutionTime(workOrders.filter(wo => wo.status === 'concluida'))
    const totalCost = workOrders.reduce((sum, wo) => sum + (parseFloat(wo.actual_cost) || 0), 0)

    return {
      totalWorkOrders: total,
      completedWorkOrders: completed,
      completionRate: total > 0 ? ((completed / total) * 100).toFixed(1) : 0,
      avgResolutionTime: avgResolutionTime,
      totalCost: totalCost
    }
  }

  const calculateAvgResolutionTime = (completedOrders) => {
    if (completedOrders.length === 0) return 0

    const totalHours = completedOrders.reduce((sum, wo) => {
      if (wo.completed_at && wo.created_at) {
        const diff = new Date(wo.completed_at) - new Date(wo.created_at)
        return sum + (diff / (1000 * 60 * 60)) // Convert to hours
      }
      return sum
    }, 0)

    return (totalHours / completedOrders.length).toFixed(1)
  }

  const processTopIssues = (workOrders) => {
    const issueCount = {}
    workOrders.forEach(wo => {
      const location = wo.units 
        ? `${wo.units.blocks?.name || ''} ${wo.units.number}`
        : wo.areas_common?.name || 'Local não especificado'
      
      issueCount[location] = (issueCount[location] || 0) + 1
    })

    return Object.entries(issueCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([location, count]) => ({ location, count }))
  }

  const exportReport = () => {
    // Implementar exportação para CSV/PDF
    const csvData = generateCSVData()
    const blob = new Blob([csvData], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const generateCSVData = () => {
    const headers = ['Tipo', 'Quantidade', 'Custo Total']
    const rows = reportData.workOrdersByType.map(item => [
      item.name,
      item.count,
      reportData.costAnalysis.find(c => c.type === item.type)?.cost || 0
    ])

    return [headers, ...rows].map(row => row.join(',')).join('\n')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Análise detalhada das ordens de serviço</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportReport}>
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="text-sm text-gray-600">
                Período: {dateRange.from?.toLocaleDateString('pt-BR')} - {dateRange.to?.toLocaleDateString('pt-BR')}
              </div>
            </div>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Tipo de relatório" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">Visão Geral</SelectItem>
                <SelectItem value="performance">Performance</SelectItem>
                <SelectItem value="costs">Custos</SelectItem>
                <SelectItem value="maintenance">Manutenção</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de O.S.</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.performanceMetrics.totalWorkOrders}</div>
            <p className="text-xs text-muted-foreground">
              No período selecionado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conclusão</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {reportData.performanceMetrics.completionRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              {reportData.performanceMetrics.completedWorkOrders} concluídas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {reportData.performanceMetrics.avgResolutionTime}h
            </div>
            <p className="text-xs text-muted-foreground">
              Para resolução
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Custo Total</CardTitle>
            <DollarSign className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              R$ {reportData.performanceMetrics.totalCost?.toFixed(2) || '0.00'}
            </div>
            <p className="text-xs text-muted-foreground">
              Em manutenções
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Status</CardTitle>
            <CardDescription>
              Quantidade de ordens de serviço por status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reportData.workOrdersByStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {reportData.workOrdersByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Ordens por Tipo</CardTitle>
            <CardDescription>
              Quantidade de solicitações por categoria
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.workOrdersByType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Tendência Mensal</CardTitle>
            <CardDescription>
              Evolução das ordens de serviço ao longo do tempo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={reportData.workOrdersByMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stackId="1"
                  stroke="#3B82F6" 
                  fill="#3B82F6" 
                  fillOpacity={0.6}
                  name="Total"
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stackId="2"
                  stroke="#10B981" 
                  fill="#10B981" 
                  fillOpacity={0.6}
                  name="Concluídas"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cost Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Análise de Custos</CardTitle>
            <CardDescription>
              Gastos por tipo de manutenção
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.costAnalysis}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip formatter={(value) => [`R$ ${value.toFixed(2)}`, 'Custo']} />
                <Bar dataKey="cost" fill="#F59E0B" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Issues */}
      <Card>
        <CardHeader>
          <CardTitle>Locais com Mais Solicitações</CardTitle>
          <CardDescription>
            Top 10 unidades/áreas com maior número de ordens de serviço
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reportData.topIssues.map((issue, index) => (
              <div key={issue.location} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2 py-1 rounded">
                    #{index + 1}
                  </div>
                  <span className="font-medium">{issue.location}</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">{issue.count}</div>
                  <div className="text-xs text-gray-500">solicitações</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
