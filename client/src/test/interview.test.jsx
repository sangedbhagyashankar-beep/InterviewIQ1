import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api'
import Step1SetUp from '../components/Step1SetUp'
import Step2Interview from '../components/Step2Interview'
import { renderWithApp } from './render'

const interviewData = {
  interviewId: 'abc',
  userName: 'Asha',
  questions: [
    { question: 'What did you build?', timeLimit: 60 },
    { question: 'How did you test it?', timeLimit: 90 },
  ],
}

const mockApi = () => vi.spyOn(api, 'post').mockImplementation(async (url) => ({
  data: {
    '/interview/start-question': { timeLeft: 60 },
    '/interview/submit-answer': { feedback: 'Good structure.' },
    '/interview/finish': { finalScore: 7 },
  }[url],
}))

describe('setup', () => {
  it('enables start only with a role and experience, then starts', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: { creditsLeft: 50 } })
    const onStart = vi.fn()
    const user = userEvent.setup()
    const { store } = renderWithApp(<Step1SetUp onStart={onStart} />, { user: { credits: 100 } })
    const start = screen.getByRole('button', { name: 'Start Interview' })
    expect(start).toBeDisabled()

    await user.type(screen.getByPlaceholderText('Enter role'), 'Developer')
    await user.type(screen.getByPlaceholderText(/Experience/), 'Fresher')
    await user.click(start)

    expect(post).toHaveBeenCalledWith('/interview/generate-questions', expect.objectContaining({ role: 'Developer', mode: 'Technical' }))
    expect(onStart).toHaveBeenCalled()
    expect(store.getState().user.userData.credits).toBe(50)
  })
})

describe('live interview', () => {
  it('goes through both questions and finishes', async () => {
    const post = mockApi()
    const onFinish = vi.fn()
    const user = userEvent.setup()
    renderWithApp(<Step2Interview interviewData={interviewData} onFinish={onFinish} />)

    for (const [index, label] of ['Next Question', 'Finish Interview'].entries()) {
      expect(await screen.findByText(interviewData.questions[index].question)).toBeInTheDocument()
      await user.type(screen.getByLabelText('Your answer'), 'I built an API')
      await user.click(await screen.findByRole('button', { name: 'Submit Answer' }))
      await user.click(await screen.findByRole('button', { name: label }))
    }

    expect(post).toHaveBeenCalledWith('/interview/submit-answer', { interviewId: 'abc', questionIndex: 1, answer: 'I built an API' })
    expect(onFinish).toHaveBeenCalledWith({ finalScore: 7 })
  })

  it('submits automatically once when the time runs out', async () => {
    vi.useFakeTimers()
    const post = mockApi()
    renderWithApp(<Step2Interview interviewData={interviewData} onFinish={() => {}} />)
    await act(() => vi.advanceTimersByTimeAsync(10))
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: 'Half an answer' } })

    await act(() => vi.advanceTimersByTimeAsync(65_000))

    const submissions = post.mock.calls.filter(([url]) => url === '/interview/submit-answer')
    expect(submissions).toHaveLength(1)
    expect(submissions[0][1].answer).toBe('Half an answer')
    expect(screen.getByText('Good structure.')).toBeInTheDocument()
  })

  it('offers a retry if the question cannot be started', async () => {
    vi.spyOn(api, 'post').mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ data: { timeLeft: 60 } })
    const user = userEvent.setup()
    renderWithApp(<Step2Interview interviewData={interviewData} onFinish={() => {}} />)

    await user.click(await screen.findByRole('button', { name: 'Retry' }))

    expect(await screen.findByRole('button', { name: 'Submit Answer' })).toBeEnabled()
  })
})
