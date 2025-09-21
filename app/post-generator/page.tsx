'use client'

import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { CopilotChat, useCopilotChatSuggestions } from '@copilotkit/react-ui'
import '@copilotkit/react-ui/styles.css'
import { TextMessage, Role } from '@copilotkit/runtime-client-gql'
import {
  Search,
  Sparkles,
  FileText,
  Twitter,
  TrendingUp,
  Send,
  User,
  ExternalLink,
  Globe,
  Brain,
  Zap,
  Star,
  ChevronDown,
  Check,
} from 'lucide-react'
import { useCoAgent, useCoAgentStateRender, useCopilotAction, useCopilotChat } from '@copilotkit/react-core'
import { ToolLogs } from '@/components/ui/tool-logs'
import { XPost, XPostPreview, XPostCompact } from '@/components/ui/x-post'
import { LinkedInPost, LinkedInPostPreview, LinkedInPostCompact } from '@/components/ui/linkedin-post'
import { Button } from '@/components/ui/button'
import { initialPrompt, suggestionPrompt } from '@/app/prompts/prompts'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { useLayout } from '../contexts/LayoutContext'

const agents = [
  {
    id: 'post_generation_agent',
    name: 'Post Generator',
    description: 'Generate posts for Linkedin and X with Gemini and Google web search',
    icon: Search,
    gradient: 'from-blue-500 to-purple-600',
    active: true,
  },
  {
    id: 'stack_analysis_agent',
    name: 'Stack Analyst',
    description: 'Analyze the stack of a Project and generate insights from it',
    icon: FileText,
    gradient: 'from-green-500 to-teal-600',
    active: false,
  },
]

const quickActions = [
  {
    label: 'Recent Research',
    icon: Search,
    color: 'text-blue-600',
    prompt: 'Generate a post about recent research on String Theory',
  },
  {
    label: 'Recent News',
    icon: FileText,
    color: 'text-green-600',
    prompt: 'Generate a post about recent news in United States',
  },
  {
    label: 'Post about Social Media',
    icon: Twitter,
    color: 'text-purple-600',
    prompt: 'Generate a post about Instagram',
  },
  { label: 'Post about Stocks', icon: TrendingUp, color: 'text-orange-600', prompt: 'Generate a post about Nvidia' },
]

interface PostInterface {
  tweet: {
    title: string
    content: string
  }
  linkedIn: {
    title: string
    content: string
  }
}

export default function PostGenerator() {
  const router = useRouter()
  const { updateLayout } = useLayout()
  const [selectedAgent, setSelectedAgent] = useState(agents[0])
  const [showColumns, setShowColumns] = useState(false)
  const [posts, setPosts] = useState<PostInterface>({
    tweet: { title: '', content: '' },
    linkedIn: { title: '', content: '' },
  })
  const [isAgentActive, setIsAgentActive] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const { setState, running } = useCoAgent({
    name: 'post_generation_agent',
    initialState: {
      tool_logs: [],
    },
  })

  const { appendMessage, setMessages } = useCopilotChat()

  // Handle clicking outside dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.dropdown-container')) {
        setIsDropdownOpen(false)
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isDropdownOpen])

  useCoAgentStateRender({
    name: 'post_generation_agent',
    render: state => {
      return <ToolLogs logs={state?.state?.tool_logs || []} />
    },
  })

  useCopilotAction({
    name: 'generate_post',
    description: 'Render a post',
    parameters: [
      {
        name: 'tweet',
        type: 'object',
        description: 'The tweet to be rendered',
        attributes: [
          {
            name: 'title',
            type: 'string',
            description: 'The title of the post',
          },
          {
            name: 'content',
            type: 'string',
            description: 'The content of the post',
          },
        ],
      },
      {
        name: 'linkedIn',
        type: 'object',
        description: 'The linkedIn post to be rendered',
        attributes: [
          {
            name: 'title',
            type: 'string',
            description: 'The title of the post',
          },
          {
            name: 'content',
            type: 'string',
            description: 'The content of the post',
          },
        ],
      },
    ],
    render: ({ args }) => {
      useEffect(() => {
        console.log('Rendering posts with args:', args)
        // console.log(posts.linkedIn.content == '')
      }, [args])
      return (
        <>
          {args.tweet?.content != '' && (
            <div className='mb-3 px-2'>
              <XPostCompact
                title={args.tweet?.title || ''}
                content={args.tweet?.content || ''}
              />
            </div>
          )}
          {args.linkedIn?.content != '' && (
            <div className='px-2'>
              <LinkedInPostCompact
                title={args.linkedIn?.title || ''}
                content={args.linkedIn?.content || ''}
              />
            </div>
          )}
        </>
      )
    },
    handler: args => {
      console.log(args, 'args')
      setShowColumns(true)
      setPosts({ tweet: args.tweet, linkedIn: args.linkedIn })
      setState(prevState => ({
        ...prevState,
        tool_logs: [],
      }))
    },
  })

  useCopilotChatSuggestions({
    available: 'enabled',
    instructions: suggestionPrompt,
  })

  return (
    <div className='flex h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50'>
      {/* Sidebar */}
      <div className='flex min-h-screen w-80 flex-col border-r border-gray-200/50 bg-white/80 shadow-xl backdrop-blur-xl'>
        {/* Header */}
        <div className='h-40 border-b border-gray-100/50 p-4'>
          <div className='mb-4 flex items-center gap-3'>
            <div className='relative'>
              <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 shadow-lg'>
                <Brain className='h-6 w-6 text-white' />
              </div>
              <div className='absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-yellow-400 to-orange-500'>
                <Star className='h-2 w-2 text-white' />
              </div>
            </div>
            <div>
              <h1 className='bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-xl font-bold text-transparent'>
                Open Gemini Canvas
              </h1>
              <p className='text-sm text-gray-600'>Advanced AI Canvas</p>
            </div>
          </div>

          {/* Enhanced Agent Selector */}
          <div className='space-y-3'>
            <label className='text-sm font-semibold text-gray-700'>Active Agent</label>
            <div className='dropdown-container relative'>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className='group flex w-full items-center justify-between rounded-xl border border-gray-200/50 bg-white/50 p-4 pr-8 text-sm shadow-sm backdrop-blur-sm transition-all duration-300 hover:bg-white/70 hover:shadow-md'
              >
                <div className='flex items-center gap-3'>
                  <div
                    className={`h-6 w-6 bg-gradient-to-r ${selectedAgent.gradient} flex items-center justify-center rounded-lg shadow-sm`}
                  >
                    <selectedAgent.icon className='h-4 w-4 text-white' />
                  </div>
                  <span className='font-medium text-gray-900'>{selectedAgent.name}</span>
                </div>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-gray-500 transition-transform duration-300',
                    isDropdownOpen && 'rotate-180',
                  )}
                />
              </button>

              {/* Dropdown Menu */}
              <div
                className={cn(
                  'absolute top-full right-0 left-0 z-50 mt-1 origin-top transform rounded-xl border border-gray-200/50 bg-white/95 shadow-xl backdrop-blur-xl transition-all duration-300',
                  isDropdownOpen
                    ? 'translate-y-0 scale-100 opacity-100'
                    : 'pointer-events-none -translate-y-2 scale-95 opacity-0',
                )}
              >
                <div className='p-1'>
                  {agents.map(agent => (
                    <button
                      key={agent.id}
                      onClick={() => {
                        if (selectedAgent.id != agent.id) {
                          updateLayout({ agent: agent.id })
                          setMessages([])
                          router.push(`/stack-analyzer`)
                        }
                        setIsDropdownOpen(false)
                      }}
                      className='group flex w-full items-center gap-3 rounded-lg p-3 text-left transition-all duration-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 hover:shadow-sm'
                    >
                      <div
                        className={`h-6 w-6 bg-gradient-to-r ${agent.gradient} flex items-center justify-center rounded-lg shadow-sm transition-transform duration-200 group-hover:scale-110`}
                      >
                        <agent.icon className='h-4 w-4 text-white' />
                      </div>
                      <div className='flex-1'>
                        <div className='flex items-center gap-2'>
                          <span className='font-medium text-gray-900 transition-colors duration-200 group-hover:text-blue-700'>
                            {agent.name}
                          </span>
                          {selectedAgent.id === agent.id && <Check className='h-4 w-4 text-blue-600' />}
                        </div>
                        <p className='mt-1 text-xs text-gray-500 transition-colors duration-200 group-hover:text-gray-600'>
                          {agent.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className='flex-1 overflow-auto'>
          {/* Chat Input at Bottom */}
          <CopilotChat
            className='h-full p-2'
            labels={{
              initial: initialPrompt,
            }}
            Input={({ onSend, inProgress }) => {
              useEffect(() => {
                if (inProgress) {
                  setIsAgentActive(true)
                } else {
                  setIsAgentActive(false)
                }
              }, [inProgress])
              const [input, setInput] = useState('')
              return (
                <>
                  <div className='space-y-3'>
                    <form className='flex flex-col gap-3'>
                      <Textarea
                        value={input}
                        onKeyDown={e => {
                          if (e.key.toLowerCase() === 'enter' && !inProgress) {
                            appendMessage(
                              new TextMessage({
                                role: Role.User,
                                content: input,
                              }),
                            )
                          }
                        }}
                        onChange={e => setInput(e.target.value)}
                        placeholder='Type your message...'
                        className='border-muted-foreground/20 min-h-[80px] resize-none rounded-xl p-3'
                      />
                      <Button
                        disabled={inProgress}
                        onClick={e => {
                          e.preventDefault()
                          if (input.trim() === '') return
                          console.log('sending message')
                          onSend(input)
                          setInput('')
                        }}
                        className='self-end rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 px-5 text-white'
                      >
                        <Send className='mr-2 h-4 w-4' />
                        Send
                      </Button>
                    </form>
                  </div>
                </>
              )
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className='flex flex-1 flex-col overflow-hidden'>
        {/* Header */}
        <div className='flex-shrink-0 border-b border-gray-200/50 bg-white/80 p-6 shadow-sm backdrop-blur-xl'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-4'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500'>
                <Sparkles className='h-5 w-5 text-white' />
              </div>
              <div>
                <h2 className='bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-2xl font-bold text-transparent'>
                  Posts Generation Canvas
                </h2>
                <p className='text-sm text-gray-600'>Powered by Gemini AI & Google Web Search</p>
              </div>
            </div>
            <div className='flex items-center gap-3'>
              {isAgentActive && (
                <Badge className='border-0 bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm'>
                  <div className='mr-2 h-2 w-2 animate-pulse rounded-full bg-white'></div>
                  Live Research
                </Badge>
              )}
              {/* <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div> */}
            </div>
          </div>
        </div>

        {/* Main Canvas */}
        <div className='flex-1 overflow-y-auto p-6'>
          {showColumns ? (
            <div className='flex min-h-full gap-6'>
              {/* LinkedIn Column - 75% */}
              {posts.linkedIn.content != '' && (
                <div className='h-full w-[75%]'>
                  <LinkedInPostPreview
                    title={posts.linkedIn.title || ''}
                    content={posts.linkedIn.content || ''}
                  />
                </div>
              )}

              {/* X Post Column - 25% */}
              {posts.tweet.content != '' && (
                <div className='h-full w-[25%]'>
                  <XPostPreview
                    title={posts.tweet.title || ''}
                    content={posts.tweet.content || ''}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className='py-16 text-center'>
              <div className='relative mb-8'>
                <div className='mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 shadow-2xl'>
                  <Brain className='h-10 w-10 text-white' />
                </div>
              </div>
              <h3 className='mb-3 bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-2xl font-bold text-transparent'>
                Ready to Explore
              </h3>
              <p className='mx-auto mb-8 max-w-md leading-relaxed text-gray-600'>
                Harness the power of Google's most advanced AI models for generating interactive LinkedIn and X Posts.
              </p>
              <div className='mx-auto grid max-w-lg grid-cols-2 gap-4'>
                {quickActions.slice(0, 4).map((action, index) => (
                  <Button
                    key={index}
                    variant='outline'
                    disabled={running}
                    className='group flex h-auto flex-col items-center gap-3 rounded-xl border-gray-200/50 bg-white/50 p-6 backdrop-blur-sm transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50'
                    onClick={() =>
                      appendMessage(
                        new TextMessage({
                          role: Role.User,
                          content: action.prompt,
                        }),
                      )
                    }
                  >
                    <action.icon
                      className={`h-6 w-6 ${action.color} transition-transform duration-200 group-hover:scale-110`}
                    />
                    <span className='text-sm font-medium'>{action.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
