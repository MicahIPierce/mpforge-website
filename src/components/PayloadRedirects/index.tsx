import type React from 'react'
import type { Page, Post } from '@/payload-types'

import { getCachedDocument } from '@/utilities/getDocument'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { notFound, redirect } from 'next/navigation'

interface Props {
  disableNotFound?: boolean
  url: string
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, url }) => {
  const redirects = await getCachedRedirects()()

  const redirectItem = redirects.find((redirect) => redirect.from === url)

  if (redirectItem) {
    if (redirectItem.to?.url) {
      // Prevent redirect loop by checking if destination is different from current URL
      const destinationUrl = redirectItem.to.url
      // Normalize URLs for comparison (remove trailing slashes)
      const normalizedDestination = destinationUrl.replace(/\/$/, '')
      const normalizedCurrent = url.replace(/\/$/, '')

      if (normalizedDestination !== normalizedCurrent && destinationUrl !== url) {
        redirect(redirectItem.to.url)
      }
    }

    let redirectUrl: string

    if (typeof redirectItem.to?.reference?.value === 'string') {
      const collection = redirectItem.to?.reference?.relationTo
      const id = redirectItem.to?.reference?.value

      const document = (await getCachedDocument(collection, id)()) as Page | Post
      redirectUrl = `${redirectItem.to?.reference?.relationTo !== 'pages' ? `/${redirectItem.to?.reference?.relationTo}` : ''}/${
        document?.slug
      }`
    } else {
      redirectUrl = `${redirectItem.to?.reference?.relationTo !== 'pages' ? `/${redirectItem.to?.reference?.relationTo}` : ''}/${
        typeof redirectItem.to?.reference?.value === 'object'
          ? redirectItem.to?.reference?.value?.slug
          : ''
      }`
    }

    // Prevent redirect loop by checking if destination is different from current URL
    if (redirectUrl) {
      const normalizedRedirectUrl = redirectUrl.replace(/\/$/, '')
      const normalizedCurrent = url.replace(/\/$/, '')

      if (normalizedRedirectUrl !== normalizedCurrent && redirectUrl !== url) {
        redirect(redirectUrl)
      }
    }
  }

  if (disableNotFound) return null

  notFound()
}
