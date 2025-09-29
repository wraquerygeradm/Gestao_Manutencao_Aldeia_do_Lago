import { useState, useEffect } from 'react'
import { useWorkOrders, useUnits, useAreas, useUsers } from '../hooks/useWorkOrders.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Clock, 
  User, 
  MapPin,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react'

const statusOptions = [
  { value: 'aguardando_autorizacao', label: 'Aguardando Autorização', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'aberta', label: 'Aberta', color: 'bg-blue-100 text-blue-800' },
  { value: 'em_andamento', label: 'Em Andamento', color: 'bg-orange-100 text-orange-800' },
  { value: 'aguardando_peca', label: 'Aguardando Peça', color: 'bg-purple-100 text-purple-800' },
  { value: 'concluida', label: 'Concluída', color: 'bg-green-100 text-green-800' },
  { value: 'cancelada', label: 'Cancelada', color: 'bg-red-100 text-red-800' }
]

const typeOptions = [
  { value: 'eletrico', label: 'Elétrico' },
  { value: 'hidraulico', label: 'Hidráulico' },
  { value: 'limpeza', label: 'Limpeza' },
  { value: 'piscina', label: 'Piscina' },
  { value: 'ar_condicionado', label: 'Ar Condicionado' },
  { value: 'elevador', label: 'Elevador' },
  { value: 'churrasqueira', label: 'Churrasqueira' },
  { value: 'iluminacao', label: 'Iluminação' },
  { value: 'ofuro', label: 'Ofurô' },
  { value: 'outros', label: 'Outros' }
]

const priorityOptions = [
  { value: 'baixa', label: 'Baixa', color: 'text-green-600' },
  { value: 'media', label: 'Média', color: 'text-yellow-600' },
  { value: 'alta', label: 'Alta', color: 'text-red-600' }
]

export function WorkOrders() {
  const { workOrders, loading, error, fetchWorkOrders, createWorkOrder, updateWorkOrder, deleteWorkOrder } = useWorkOrders()
  const { units } = useUnits()
  const { areas } = useAreas()
  const { users } = useUsers()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: '',
    priority: 'media',
    unit_id: '',
    area_id: '',
    assigned_to: ''
  })

  useEffect(() => {
    fetchWorkOrders({ status: statusFilter, type: typeFilter })
  }, [statusFilter, typeFilter])

  const filteredWorkOrders = workOrders.filter(wo =>
    wo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    wo.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusBadge = (status) => {
    const statusConfig = statusOptions.find(s => s.value === status)
    return statusConfig ? statusConfig : { label: status, color: 'bg-gray-100 text-gray-800' }
  }

  const getPriorityColor = (priority) => {
    const priorityConfig = priorityOptions.find(p => p.value === priority)
    return priorityConfig ? priorityConfig.color : 'text-gray-600'
  }

  const handleCreateWorkOrder = async (e) => {
    e.preventDefault()
    
    const workOrderData = {
      ...formData,
      created_by: users.find(u => u.role === 'admin')?.id, // Assumindo usuário admin atual
      status: 'aberta'
    }

    const { error } = await createWorkOrder(workOrderData)
    
    if (!error) {
      setShowCreateDialog(false)
      setFormData({
        title: '',
        description: '',
        type: '',
        priority: 'media',
        unit_id: '',
        area_id: '',
        assigned_to: ''
      })
    }
  }

  const handleStatusUpdate = async (workOrderId, newStatus) => {
    await updateWorkOrder(workOrderId, { 
      status: newStatus,
      ...(newStatus === 'concluida' && { completed_at: new Date().toISOString() })
    })
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getLocationName = (workOrder) => {
    if (workOrder.units) {
      return `${workOrder.units.blocks?.name || ''} ${workOrder.units.number}`
    }
    return workOrder.areas_common?.name || 'Local não especificado'
  }

  if (loading && workOrders.length === 0) {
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
          <h1 className="text-2xl font-bold text-gray-900">Ordens de Serviço</h1>
          <p className="text-gray-600">Gerencie todas as solicitações de manutenção</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" />
              Nova O.S.
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Criar Nova Ordem de Serviço</DialogTitle>
              <DialogDescription>
                Preencha os dados para criar uma nova ordem de serviço
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateWorkOrder} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Reparo na torneira"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Tipo *</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descreva o problema ou serviço necessário"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="priority">Prioridade</Label>
                  <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map(priority => (
                        <SelectItem key={priority.value} value={priority.value}>
                          {priority.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assigned_to">Atribuir para</Label>
                  <Select value={formData.assigned_to} onValueChange={(value) => setFormData({ ...formData, assigned_to: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um técnico" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.filter(u => u.role === 'tecnico').map(user => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Local *</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="unit_id" className="text-sm text-gray-600">Unidade</Label>
                    <Select 
                      value={formData.unit_id} 
                      onValueChange={(value) => setFormData({ ...formData, unit_id: value, area_id: '' })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma unidade" />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map(unit => (
                          <SelectItem key={unit.id} value={unit.id}>
                            {unit.blocks?.name || ''} {unit.number}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="area_id" className="text-sm text-gray-600">Área Comum</Label>
                    <Select 
                      value={formData.area_id} 
                      onValueChange={(value) => setFormData({ ...formData, area_id: value, unit_id: '' })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma área" />
                      </SelectTrigger>
                      <SelectContent>
                        {areas.map(area => (
                          <SelectItem key={area.id} value={area.id}>
                            {area.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Criando...' : 'Criar O.S.'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar por título ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrar por status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos os status</SelectItem>
                  {statusOptions.map(status => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filtrar por tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos os tipos</SelectItem>
                  {typeOptions.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Work Orders List */}
      <div className="space-y-4">
        {filteredWorkOrders.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <ClipboardList className="mx-auto h-12 w-12" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma ordem de serviço encontrada
              </h3>
              <p className="text-gray-600">
                {searchTerm || statusFilter || typeFilter 
                  ? 'Tente ajustar os filtros de busca'
                  : 'Crie sua primeira ordem de serviço clicando no botão acima'
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredWorkOrders.map((workOrder) => {
            const statusConfig = getStatusBadge(workOrder.status)
            return (
              <Card key={workOrder.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {workOrder.title}
                        </h3>
                        <Badge className={statusConfig.color}>
                          {statusConfig.label}
                        </Badge>
                        <span className={`text-sm font-medium ${getPriorityColor(workOrder.priority)}`}>
                          Prioridade {workOrder.priority}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {getLocationName(workOrder)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatDate(workOrder.created_at)}
                        </div>
                        {workOrder.assigned_to_user && (
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            {workOrder.assigned_to_user.name}
                          </div>
                        )}
                      </div>

                      {workOrder.description && (
                        <p className="text-gray-700 mb-3 line-clamp-2">
                          {workOrder.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedWorkOrder(workOrder)
                          setShowDetailsDialog(true)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      
                      {workOrder.status !== 'concluida' && workOrder.status !== 'cancelada' && (
                        <Select
                          value={workOrder.status}
                          onValueChange={(value) => handleStatusUpdate(workOrder.id, value)}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map(status => (
                              <SelectItem key={status.value} value={status.value}>
                                {status.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Work Order Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Detalhes da Ordem de Serviço</DialogTitle>
          </DialogHeader>
          {selectedWorkOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Informações Gerais</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Título:</strong> {selectedWorkOrder.title}</div>
                    <div><strong>Tipo:</strong> {typeOptions.find(t => t.value === selectedWorkOrder.type)?.label}</div>
                    <div><strong>Prioridade:</strong> {selectedWorkOrder.priority}</div>
                    <div><strong>Status:</strong> {getStatusBadge(selectedWorkOrder.status).label}</div>
                    <div><strong>Local:</strong> {getLocationName(selectedWorkOrder)}</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Datas e Responsáveis</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Criado em:</strong> {formatDate(selectedWorkOrder.created_at)}</div>
                    <div><strong>Criado por:</strong> {selectedWorkOrder.created_by_user?.name || 'N/A'}</div>
                    <div><strong>Atribuído para:</strong> {selectedWorkOrder.assigned_to_user?.name || 'Não atribuído'}</div>
                    {selectedWorkOrder.completed_at && (
                      <div><strong>Concluído em:</strong> {formatDate(selectedWorkOrder.completed_at)}</div>
                    )}
                  </div>
                </div>
              </div>
              
              {selectedWorkOrder.description && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Descrição</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-md">
                    {selectedWorkOrder.description}
                  </p>
                </div>
              )}

              {(selectedWorkOrder.estimated_cost || selectedWorkOrder.actual_cost || selectedWorkOrder.materials_used || selectedWorkOrder.hours_worked) && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Custos e Materiais</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {selectedWorkOrder.estimated_cost && (
                      <div><strong>Custo Estimado:</strong> R$ {selectedWorkOrder.estimated_cost}</div>
                    )}
                    {selectedWorkOrder.actual_cost && (
                      <div><strong>Custo Real:</strong> R$ {selectedWorkOrder.actual_cost}</div>
                    )}
                    {selectedWorkOrder.hours_worked && (
                      <div><strong>Horas Trabalhadas:</strong> {selectedWorkOrder.hours_worked}h</div>
                    )}
                    {selectedWorkOrder.materials_used && (
                      <div className="col-span-2">
                        <strong>Materiais Utilizados:</strong>
                        <p className="mt-1 bg-gray-50 p-2 rounded text-gray-700">
                          {selectedWorkOrder.materials_used}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
