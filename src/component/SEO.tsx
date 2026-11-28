import { Helmet } from 'react-helmet-async'

const SITE_NAME = 'E-Commerce Store'

type SEOProps = {
    title: string,
    description: string,
    noIndex?: boolean,
    children?: React.ReactNode
}

export const SEO = ({ title, description, noIndex, children }: SEOProps) => {
    const url = `${window.location.origin}${window.location.pathname}`
    const shortDescription = description.length > 160 ? description.substring(0, 157) + '...' : description

    return (
        <Helmet>
            <title>{title} | {SITE_NAME}</title>
            <meta name="description" content={shortDescription} />
            <link rel="canonical" href={url} />
            {noIndex && <meta name="robots" content="noindex, nofollow" />}

            <meta property="og:type" content='website' />
            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={shortDescription} />
            <meta property="og:url" content={url} />

            <meta name='twitter:card' content='summary' />
            <meta name='twitter:title' content={title} />
            <meta name='twitter:description' content={shortDescription} />
            {children}
        </Helmet>
    )
}