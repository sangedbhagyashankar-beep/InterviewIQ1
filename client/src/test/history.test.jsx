import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api'
import Step3Report from '../components/Step3Report'
import InterviewHistory from '../pages/InterviewHistory'
import { getPerformance } from '../utils/performance'
import { renderWithApp } from './render'

const mockHistory = (list, progress) => vi.spyOn(api, 'get').mockImplementation(async (url) => ({
  data: url.endsWith('progress') ? progress : list,
}))

describe('history', () => {
  it('shows past interviews and what to practise next', async () => {
    mockHistory(
      [{ _id: '1', role: 'Developer', experience: 'Fresher', mode: 'HR', finalScore: 6, status: 'completed', createdAt: '2026-12-01' }],
      { completed: 1, averageScore: 6, bestScore: 6, change: null, skills: { correctness: 4 }, focus: { skill: 'correctness', tip: 'Revise core topics.' } },
    )
    renderWithApp(<InterviewHistory />)

    expect(await screen.findByText('Developer')).toBeInTheDocument()
    expect(screen.getByText('Practise next: correctness (4/10)')).toBeInTheDocument()
  })

  it('has an empty state', async () => {
    mockHistory([], { completed: 0 })
    renderWithApp(<InterviewHistory />)
    expect(await screen.findByText(/No interviews found/)).toBeInTheDocument()
  })

  it('shows an error instead of a false empty list', async () => {
    vi.spyOn(api, 'get').mockRejectedValue(new Error('down'))
    renderWithApp(<InterviewHistory />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your history')
    expect(screen.queryByText(/No interviews found/)).not.toBeInTheDocument()
  })
})

describe('report', () => {
  it('shows the score, verdict and feedback', () => {
    renderWithApp(<Step3Report report={{
      finalScore: 8.2, confidence: 8, communication: 8, correctness: 8,
      questionWiseScore: [{ question: 'What did you build?', score: 8, feedback: 'Clear answer.' }],
    }} />)
    expect(screen.getByText('Ready for job opportunities.')).toBeInTheDocument()
    expect(screen.getByText('Clear answer.')).toBeInTheDocument()
  })

  it('bands scores at the boundaries', () => {
    expect(getPerformance(8).verdict).toMatch(/Ready/)
    expect(getPerformance(5).verdict).toMatch(/minor/)
    expect(getPerformance(4.9).verdict).toMatch(/Significant/)
  })
})
