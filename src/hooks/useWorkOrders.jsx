import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.jsx'

export function useWorkOrders() {
  const [workOrders, setWorkOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchWorkOrders = async (filters = {}) => {
    setLoading(true)
    setError(null)
    
    try {
      let query = supabase
        .from('work_orders')
        .select(`
          *,
          units(number, blocks(name)),
          areas_common(name),
          created_by_user:users!created_by(name),
          assigned_to_user:users!assigned_to(name)
        `)
        .order('created_at', { ascending: false })

      // Aplicar filtros
      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.type) {
        query = query.eq('type', filters.type)
      }
      if (filters.priority) {
        query = query.eq('priority', filters.priority)
      }

      const { data, error } = await query

      if (error) throw error

      setWorkOrders(data || [])
    } catch (err) {
      setError(err.message)
      console.error('Erro ao buscar ordens de serviço:', err)
    } finally {
      setLoading(false)
    }
  }

  const createWorkOrder = async (workOrderData) => {
    setLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase
        .from('work_orders')
        .insert([workOrderData])
        .select()

      if (error) throw error

      // Atualizar lista local
      await fetchWorkOrders()
      
      return { data: data[0], error: null }
    } catch (err) {
      setError(err.message)
      return { data: null, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const updateWorkOrder = async (id, updates) => {
    setLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase
        .from('work_orders')
        .update(updates)
        .eq('id', id)
        .select()

      if (error) throw error

      // Atualizar lista local
      setWorkOrders(prev => 
        prev.map(wo => wo.id === id ? { ...wo, ...updates } : wo)
      )

      return { data: data[0], error: null }
    } catch (err) {
      setError(err.message)
      return { data: null, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const deleteWorkOrder = async (id) => {
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase
        .from('work_orders')
        .delete()
        .eq('id', id)

      if (error) throw error

      // Remover da lista local
      setWorkOrders(prev => prev.filter(wo => wo.id !== id))

      return { error: null }
    } catch (err) {
      setError(err.message)
      return { error: err.message }
    } finally {
      setLoading(false)
    }
  }

  const uploadAttachment = async (workOrderId, file) => {
    setLoading(true)
    setError(null)

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${workOrderId}/${Date.now()}.${fileExt}`

      // Upload do arquivo
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('work-order-attachments')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      // Obter URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('work-order-attachments')
        .getPublicUrl(fileName)

      // Salvar referência no banco
      const { data, error } = await supabase
        .from('attachments')
        .insert([{
          work_order_id: workOrderId,
          file_url: publicUrl,
          file_name: file.name,
          file_type: file.type
        }])
        .select()

      if (error) throw error

      return { data: data[0], error: null }
    } catch (err) {
      setError(err.message)
      return { data: null, error: err.message }
    } finally {
      setLoading(false)
    }
  }

  return {
    workOrders,
    loading,
    error,
    fetchWorkOrders,
    createWorkOrder,
    updateWorkOrder,
    deleteWorkOrder,
    uploadAttachment
  }
}

export function useUnits() {
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchUnits = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('units')
        .select(`
          *,
          blocks(name),
          owners(name, type)
        `)
        .order('number')

      if (error) throw error
      setUnits(data || [])
    } catch (err) {
      console.error('Erro ao buscar unidades:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUnits()
  }, [])

  return { units, loading, fetchUnits }
}

export function useAreas() {
  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchAreas = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('areas_common')
        .select('*')
        .order('name')

      if (error) throw error
      setAreas(data || [])
    } catch (err) {
      console.error('Erro ao buscar áreas comuns:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAreas()
  }, [])

  return { areas, loading, fetchAreas }
}

export function useUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('name')

      if (error) throw error
      setUsers(data || [])
    } catch (err) {
      console.error('Erro ao buscar usuários:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  return { users, loading, fetchUsers }
}
